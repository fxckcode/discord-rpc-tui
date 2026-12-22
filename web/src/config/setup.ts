export const setupGuide = {
  introduction:
    "Use Node.js 22+, pnpm, Bash, and the Discord desktop app. Configure your Client ID before the installer offers to start a service.",
  developerPortal: "Create an application and copy its Client ID",
  configuration: "See the configuration reference",
  steps: [
    {
      title: "1. Clone and install dependencies",
      description: "Install the CLI dependencies from the repository root.",
      command:
        "git clone https://github.com/fxckcode/discord-rpc-tui.git\ncd discord-rpc-tui\npnpm install",
    },
    {
      title: "2. Configure your Discord Client ID",
      description:
        "Create a Discord application using the link below. Copy the example without replacing an existing config, then edit clientId to your application's Client ID and save the file.",
      command:
        "mkdir -p ~/.config/discord-rpc-tui\ncp -n config.example.json ~/.config/discord-rpc-tui/config.json\n${EDITOR:-nano} ~/.config/discord-rpc-tui/config.json",
    },
    {
      title: "3. Install and run",
      description:
        "Keep Discord desktop open. Run the installer only after saving your Client ID. On Linux with systemd, it offers to start the service; otherwise launch the TUI using the installed binary.",
      command:
        "bash install.sh\n# Without systemd (or to run the TUI manually):\n~/.local/share/discord-rpc-tui/bin/rpc-tui",
    },
    {
      title: "4. Apply a presence",
      description:
        "Open a new terminal to pick up the installed command. set-activity saves your configuration and starts or restarts the Linux systemd service; without systemd, restart the TUI to load it. No MCP server is required.",
      command: 'rpc-tui set-activity \'{"state":"Hello Discord!","type":0}\'',
    },
  ],
} as const;
