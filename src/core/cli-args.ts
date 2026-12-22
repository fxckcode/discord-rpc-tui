export const CLI_USAGE = `Usage:
  rpc-tui                     Start the TUI (headless when stdin is not a TTY)
  rpc-tui set-activity <JSON> Update activity and apply it via the service
  rpc-tui mcp                 Start the MCP server over stdio
  rpc-tui mcp --sse [--port PORT]
                              Start the MCP HTTP server (default port: 3100)
  rpc-tui --help, -h           Show this help
`;

export type CliArguments =
  | { mode: 'tui' }
  | { mode: 'help' }
  | { mode: 'set-activity'; activityJson: string }
  | { mode: 'mcp'; sse: boolean; port: number }
  | { mode: 'error'; message: string };

function isHelp(args: string[]): boolean {
  return args.length === 1 && (args[0] === '--help' || args[0] === '-h');
}

export function parseCliArgs(args: string[]): CliArguments {
  if (args.length === 0) return { mode: 'tui' };
  if (isHelp(args)) return { mode: 'help' };

  const [command, ...options] = args;
  if (command === 'set-activity') {
    if (isHelp(options)) return { mode: 'help' };
    if (!options.length) return { mode: 'error', message: 'set-activity requires a JSON activity' };
    if (options[0].startsWith('-')) {
      return { mode: 'error', message: `Unknown set-activity option: ${options[0]}` };
    }
    return { mode: 'set-activity', activityJson: options.join(' ') };
  }

  if (command !== 'mcp') {
    return { mode: 'error', message: `Unknown command or option: ${command}` };
  }
  if (isHelp(options)) return { mode: 'help' };

  let sse = false;
  let port: number | undefined;
  for (let i = 0; i < options.length; i++) {
    const option = options[i];
    if (option === '--sse' && !sse) {
      sse = true;
    } else if (option === '--port' && port === undefined) {
      const value = options[++i];
      if (!value || !/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
        return { mode: 'error', message: '--port requires an integer between 1 and 65535' };
      }
      port = Number(value);
    } else {
      return { mode: 'error', message: `Unknown or repeated MCP option: ${option}` };
    }
  }

  if (port !== undefined && !sse) {
    return { mode: 'error', message: '--port can only be used with --sse' };
  }
  return { mode: 'mcp', sse, port: port ?? 3100 };
}
