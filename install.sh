#!/usr/bin/env bash
set -euo pipefail

echo "=== RPCraft installer ==="

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
INSTALL_DIR="${HOME}/.local/share/discord-rpc-tui"
BIN_DIR="${INSTALL_DIR}/bin"
CONFIG_DIR="${HOME}/.config/discord-rpc-tui"
WITH_SERVICE=1

usage() {
  cat << 'USAGE'
Usage: bash install.sh [--no-service]

  --no-service   Install the CLI only. Skips the systemd user service.
  -h, --help     Show this help.
USAGE
}

for arg in "$@"; do
  case "$arg" in
    --no-service) WITH_SERVICE=0 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage >&2; exit 1 ;;
  esac
done

fail() {
  echo "Error: $1" >&2
  exit 1
}

# Asks a yes/no question. Without a terminal or input, the answer is no.
confirm() {
  local answer
  read -rp "$1 (Y/n): " answer || { echo ""; return 1; }
  [[ ! "$answer" =~ ^[Nn] ]]
}

NODE_BIN="$(command -v node || true)"
[ -n "$NODE_BIN" ] || fail "Node.js 22.12.0 or newer is required. Install it and run this again."
supported_node() {
  "$1" -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 12) ? 0 : 1)' >/dev/null
}
supported_node "$NODE_BIN" \
  || fail "Node.js 22.12.0 or newer is required. Found $("$NODE_BIN" --version)."
command -v pnpm &>/dev/null || fail "pnpm is required. See https://pnpm.io/installation"

# Build
echo "Building..."
cd "$SCRIPT_DIR"
pnpm install --frozen-lockfile || fail "Could not install the build dependencies."
pnpm build || fail "The build failed. Nothing was installed."

# Install files
mkdir -p "$BIN_DIR"
cp -r dist "$INSTALL_DIR/"
cp package.json pnpm-lock.yaml pnpm-workspace.yaml "$INSTALL_DIR/"

# The bundle loads its dependencies at runtime, so the CLI does not start without them.
echo "Installing production dependencies..."
(cd "$INSTALL_DIR" && pnpm install --prod --frozen-lockfile) \
  || fail "Could not install the production dependencies in $INSTALL_DIR. The CLI is not usable yet."

# Create wrapper (points to INSTALL_DIR — survives deleting the clone)
printf '#!/usr/bin/env bash\nset -euo pipefail\nINSTALL_DIR=%q\nINSTALL_NODE=%q\n' "$INSTALL_DIR" "$NODE_BIN" > "$BIN_DIR/rpc-tui"
declare -f supported_node >> "$BIN_DIR/rpc-tui"
cat >> "$BIN_DIR/rpc-tui" << 'WRAPPER'
cd "$INSTALL_DIR"
if [ -x "$INSTALL_NODE" ] && supported_node "$INSTALL_NODE"; then
  exec "$INSTALL_NODE" dist/index.js "$@"
fi
# Version-manager initialization is optional, not a prerequisite for PATH nodes.
path_node="$(command -v node || true)"
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
runtime_node=""
if [ -s "$NVM_DIR/nvm.sh" ]; then
  source "$NVM_DIR/nvm.sh" >/dev/null 2>&1 || true
  if declare -F nvm >/dev/null; then
    if nvm use --silent default >/dev/null 2>&1 && supported_node node >/dev/null 2>&1; then
      runtime_node="$(command -v node)"
    fi
  fi
fi
# A deleted default alias must not strand other supported installed versions.
if [ -z "$runtime_node" ]; then
best_major=0 best_minor=0 best_patch=0
for candidate in "$NVM_DIR"/versions/node/v*/bin/node; do
  [ -x "$candidate" ] || continue
  version="${candidate%/bin/node}"
  version="${version##*/}"
  if [[ "$version" =~ ^v([0-9]+)\.([0-9]+)\.([0-9]+)$ ]]; then
    major="${BASH_REMATCH[1]}" minor="${BASH_REMATCH[2]}" patch="${BASH_REMATCH[3]}"
    (( major > 22 || (major == 22 && minor >= 12) )) || continue
    if (( major > best_major || (major == best_major && minor > best_minor) || (major == best_major && minor == best_minor && patch > best_patch) )); then
      runtime_node="$candidate"
      best_major="$major" best_minor="$minor" best_patch="$patch"
    fi
  fi
done
fi
if [ -z "$runtime_node" ]; then
  runtime_node="$path_node"
fi
if [ -z "$runtime_node" ] || ! supported_node "$runtime_node"; then
  echo 'RPCraft requires Node.js 22.12.0+. Install Node and rerun install.sh.' >&2
  exit 127
fi
exec "$runtime_node" dist/index.js "$@"
WRAPPER
chmod +x "$BIN_DIR/rpc-tui"
echo "Binary installed to: $BIN_DIR/rpc-tui"

# Add to PATH for current and future shells
case "$SHELL" in
  *fish)
    fish -c "set -U fish_user_paths $BIN_DIR \$fish_user_paths" 2>/dev/null && echo "Added to fish PATH (universal)" || true
    ;;
  *zsh)
    if ! grep -q "$BIN_DIR" "$HOME/.zshrc" 2>/dev/null; then
      echo "export PATH=\"\$PATH:$BIN_DIR\"" >> "$HOME/.zshrc"
      echo "Added to ~/.zshrc"
    fi
    ;;
  *)
    if ! grep -q "$BIN_DIR" "$HOME/.bashrc" 2>/dev/null; then
      echo "export PATH=\"\$PATH:$BIN_DIR\"" >> "$HOME/.bashrc"
      echo "Added to ~/.bashrc"
    fi
    ;;
esac

# Add to current session
export PATH="$PATH:$BIN_DIR"

# Create default config
if [ ! -f "$CONFIG_DIR/config.json" ]; then
  mkdir -p "$CONFIG_DIR"
  cat > "$CONFIG_DIR/config.json" << 'CONFIG'
{
  "clientId": "YOUR_CLIENT_ID_HERE",
  "transport": "ipc",
  "rotationInterval": 600,
  "profiles": [
    {
      "name": "My Presence",
      "activity": {
        "state": "Doing something cool",
        "details": "TypeScript · Systems",
        "type": 0
      }
    }
  ]
}
CONFIG
  echo "Config created at: $CONFIG_DIR/config.json"
  echo "Set your Discord Client ID in it: https://discord.com/developers/applications"
else
  echo "Config already exists at: $CONFIG_DIR/config.json"
fi

# Systemd user service (Linux only, optional). A failure here leaves the CLI usable.
SERVICE_NOTE=""
install_service() {
  local systemd_dir="${HOME}/.config/systemd/user"
  mkdir -p "$systemd_dir" || return 1
  cp "$SCRIPT_DIR/systemd/discord-rpc-tui.service" "$systemd_dir/" || return 1
  systemctl --user daemon-reload || return 1
  echo "Systemd service installed"
  if confirm "Start on login?"; then
    systemctl --user enable discord-rpc-tui || return 1
    echo "Auto-start enabled"
  fi
  if confirm "Start now?"; then
    systemctl --user start discord-rpc-tui || return 1
    echo "Service started"
  fi
}

if [ "$WITH_SERVICE" -eq 0 ]; then
  SERVICE_NOTE="Service skipped. Run rpc-tui to start RPCraft."
elif [[ "$(uname)" != "Linux" ]] || ! command -v systemctl &>/dev/null; then
  SERVICE_NOTE="No systemd here, so there is no service. Run rpc-tui to start RPCraft."
elif ! install_service; then
  SERVICE_NOTE="Warning: the service could not be set up. The CLI works: run rpc-tui to start RPCraft."
fi

echo ""
echo "=== Installation complete ==="
echo ""
[ -z "$SERVICE_NOTE" ] || { echo "$SERVICE_NOTE"; echo ""; }
echo "  rpc-tui            # Launch the TUI"
echo "  rpc-tui mcp        # Start the MCP server"
echo "  rpc-tui --help     # Show help"
echo ""
echo "Config: $CONFIG_DIR/config.json"
echo ""
echo "Open a new terminal or restart your shell to use 'rpc-tui'"
