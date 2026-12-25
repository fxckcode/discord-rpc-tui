# RPCraft

**Tell your agent. Discord follows.**

Change your Discord presence from the coding agent you already use: Claude Code, Codex, Pi, Cursor or any other that supports [MCP](https://modelcontextprotocol.io). RPCraft is the open source server in between. It also has a terminal interface, a background service and a [gallery](https://www.rpcraft.cloud/presences) of presences ready to copy.

[Website](https://www.rpcraft.cloud) · [Docs](https://www.rpcraft.cloud/docs) · [Gallery](https://www.rpcraft.cloud/presences) · [Contribute](CONTRIBUTING.md)

## Quick start

You need Node.js 22.12.0 or newer, [pnpm](https://pnpm.io/installation), git and the Discord desktop app open. Discord in a browser does not work.

### 1. Install

```bash
git clone https://github.com/fxckcode/discord-rpc-tui.git
cd discord-rpc-tui
bash install.sh
```

The installer builds the CLI and copies it to `~/.local/share/discord-rpc-tui`, so you can delete the clone. On Linux it also offers a background service. For the CLI alone, run `bash install.sh --no-service`.

### 2. Set your Client ID

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create a **New Application**.
2. In **General Information**, copy the **Application ID**. That is your Client ID, and it is public.
3. Put it in `~/.config/discord-rpc-tui/config.json`:

```json
{
  "clientId": "YOUR_CLIENT_ID_HERE",
  "profiles": [
    { "name": "Hello", "activity": { "name": "RPCraft", "details": "It works", "type": 0 } }
  ]
}
```

### 3. Start it

Open a new terminal and run `rpc-tui`.

### 4. Check that Discord picked it up

The terminal shows **connected** and your profile shows **Playing RPCraft**. If it is connected but your profile is empty, turn on activity sharing in Discord, under User Settings, Activity Privacy.

## Connect your agent

Once `@rpcraft/cli` is published on npm, you can skip the install and use `npx -y @rpcraft/cli mcp` wherever this table says `rpc-tui mcp`:

```bash
claude mcp add --scope user rpcraft -- npx -y @rpcraft/cli mcp
```

| Agent | Setup |
| --- | --- |
| Claude Code | `claude mcp add --scope user rpcraft -- rpc-tui mcp` |
| Codex | `codex mcp add rpcraft -- rpc-tui mcp` |
| Pi 0.99+ | `pi mcp add rpcraft -- rpc-tui mcp` |
| Antigravity | `agy mcp add rpcraft -- rpc-tui mcp` |
| Any other | Command `rpc-tui`, argument `mcp`. See [the docs](https://www.rpcraft.cloud/docs#agents) |

Then say: "Set my Discord presence to deep work."

| Tool | What it does |
| --- | --- |
| `set_activity` | Sets the presence: name, details, state, type, images, elapsed time and up to two buttons |
| `set_profile` | Applies a profile from your config by name |
| `list_profiles` | Lists the profiles in your config |
| `get_status` | Tells whether RPCraft is connected and whether Discord is open |
| `connect`, `disconnect` | Connects, or clears the presence and disconnects |
| `open_dev_portal` | Gives the address where you upload images |

What an agent sets lasts as long as its session.

## Commands

| Command | What it does |
| --- | --- |
| `rpc-tui` | Opens the terminal interface. Without a terminal, it runs in the background |
| `rpc-tui set-activity '<JSON>'` | Saves a presence as your first profile. On Linux it restarts the service |
| `rpc-tui mcp` | Starts the MCP server for a local agent |
| `rpc-tui mcp --sse --port 3100` | Starts it over HTTP, on this computer only |
| `rpc-tui --help` | Shows every command |

In the terminal interface: `q` quits, `Space` pauses, `n` goes to the next profile and `r` reloads the config.

## Configuration

`~/.config/discord-rpc-tui/config.json`:

```json
{
  "clientId": "123456789012345678",
  "rotationInterval": 600,
  "showRepoButton": true,
  "profiles": [
    {
      "name": "Coding",
      "activity": {
        "name": "Deep work",
        "details": "Rewriting the parser",
        "state": "Back at lunch",
        "type": 0,
        "startTimestamp": true,
        "largeImageUrl": "https://www.rpcraft.cloud/art/midnight-code.png",
        "buttons": [{ "label": "See the project", "url": "https://github.com/you/project" }]
      }
    }
  ]
}
```

- `rotationInterval`: seconds before the next profile, in the terminal and in the service. `0` stays on the first one.
- `showRepoButton`: adds a button that links to `repoUrl`. Set it to `false` to remove it.
- `transport`: only `"ipc"`, the local connection to the Discord app. You can leave it out. Any other value is an error.
- `type`: `0` playing, `1` streaming, `2` listening, `3` watching, `5` competing.

### Images

| Field | Where the image lives | Animated |
| --- | --- | --- |
| `largeImageUrl`, `smallImageUrl` | Any public HTTPS address | GIF, animated WebP and AVIF |
| `largeImageKey`, `smallImageKey` | Uploaded to your application, under Rich Presence, Art Assets | No |

## Background service

Linux with systemd only, and optional:

```bash
systemctl --user start discord-rpc-tui
systemctl --user enable discord-rpc-tui
systemctl --user status discord-rpc-tui
journalctl --user -u discord-rpc-tui -f
```

## Platforms

| Platform | CLI and MCP server | Installer and service |
| --- | --- | --- |
| Linux | Tested in CI. Covers the regular, Snap and Flatpak Discord packages | Supported with systemd |
| macOS | Looks for Discord in the temporary folder. Not verified yet | The installer skips the service |
| Windows | Checked by hand on Windows 11: the CLI and MCP server showed presences in the Discord desktop app | Not available |

On macOS and Windows you can run it by hand: `pnpm install`, `pnpm build`, `node dist/index.js`. If you try it, [tell us how it went](https://github.com/fxckcode/discord-rpc-tui/issues/new/choose).

## Upgrade and uninstall

To upgrade, run `git pull` and `bash install.sh` again. Your config is kept.

To remove it:

```bash
systemctl --user disable --now discord-rpc-tui   # only if you use the service
rm -f ~/.config/systemd/user/discord-rpc-tui.service
rm -r ~/.local/share/discord-rpc-tui
```

### From npm

`@rpcraft/cli` is not on npm yet. It will be, from the first tagged release:

```bash
npm install -g @rpcraft/cli       # install
npm install -g @rpcraft/cli@latest # upgrade
npm uninstall -g @rpcraft/cli     # uninstall
```

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md). Adding a presence to the gallery takes one entry in one file. Report security problems [in private](SECURITY.md).

## License

[MIT](LICENSE). Not affiliated with Discord Inc.
