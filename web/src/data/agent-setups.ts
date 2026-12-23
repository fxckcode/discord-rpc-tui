const mcpServers = `{
  "mcpServers": {
    "rpcraft": {
      "command": "rpc-tui",
      "args": ["mcp"]
    }
  }
}`;

export interface AgentSetup {
  name: string;
  command: string;
  title: string;
  code: string;
  check: string;
  isConfig?: boolean;
}

const run = 'Run this in your terminal';

export const agentSetups: AgentSetup[] = [
  {
    name: 'Claude Code',
    command: 'claude',
    title: run,
    code: 'claude mcp add --scope user rpcraft -- rpc-tui mcp',
    check: 'Run claude mcp list.'
  },
  {
    name: 'Codex',
    command: 'codex',
    title: run,
    code: 'codex mcp add rpcraft -- rpc-tui mcp',
    check: 'Run codex mcp list.'
  },
  {
    name: 'Pi',
    command: 'pi',
    title: run,
    code: 'pi mcp add rpcraft -- rpc-tui mcp',
    check: 'Run pi mcp list. You need Pi 0.99 or newer.'
  },
  {
    name: 'Antigravity',
    command: 'agy',
    title: run,
    code: 'agy mcp add rpcraft -- rpc-tui mcp',
    check: 'Type /mcp inside agy.'
  },
  {
    name: 'Cursor CLI',
    command: 'agent',
    title: 'Add this to ~/.cursor/mcp.json',
    code: mcpServers,
    check: 'Run agent mcp list.',
    isConfig: true
  },
  {
    name: 'OpenCode',
    command: 'opencode',
    title: 'Add this to opencode.json (OpenCode 2)',
    code: `{
  "mcp": {
    "servers": {
      "rpcraft": {
        "type": "local",
        "command": ["rpc-tui", "mcp"]
      }
    }
  }
}`,
    check: 'Run opencode mcp list.',
    isConfig: true
  },
  {
    name: 'Hermes',
    command: 'hermes',
    title: run,
    code: 'hermes mcp add rpcraft --command rpc-tui --args mcp',
    check: 'Run hermes mcp test rpcraft.'
  },
  {
    name: 'Any other agent',
    command: 'mcp',
    title: 'Add this to its MCP settings',
    code: mcpServers,
    check: 'Look for rpcraft in its list of tools.',
    isConfig: true
  }
];
