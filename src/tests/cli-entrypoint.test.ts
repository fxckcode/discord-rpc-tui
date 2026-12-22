import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
let buildDir: string;

beforeAll(() => {
  // Build with the production CLI configuration, in an isolated directory
  // inside the repository so external dependencies still resolve.
  buildDir = mkdtempSync(join(root, '.cli-entrypoint-'));
  execFileSync(process.execPath, [
    join(root, 'node_modules', 'tsup', 'dist', 'cli-default.js'),
    'src/index.tsx', '--out-dir', buildDir, '--format', 'esm', '--clean',
  ], { cwd: root, timeout: 30_000, stdio: 'pipe' });
}, 35_000);

afterAll(() => {
  if (buildDir) rmSync(buildDir, { recursive: true, force: true });
});

function runCli(args: string[], withConfig = true) {
  const home = mkdtempSync(join(tmpdir(), 'rpc-tui-entrypoint-'));
  try {
    // Malformed config makes accidental dispatch fail before connecting.
    // A help or argument-error path must not try to load it at all.
    const configDir = join(home, '.config', 'discord-rpc-tui');
    const configPath = join(configDir, 'config.json');
    const sentinel = 'not JSON';
    if (withConfig) {
      mkdirSync(configDir, { recursive: true });
      writeFileSync(configPath, sentinel);
    }
    const result = spawnSync(process.execPath, [join(buildDir, 'index.js'), ...args], {
      cwd: root,
      env: {
        ...process.env,
        HOME: home,
        USERPROFILE: home,
        XDG_CONFIG_HOME: join(home, '.config'),
        XDG_RUNTIME_DIR: home,
        TMPDIR: home,
        TEMP: home,
        TMP: home,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf-8',
      timeout: 10_000,
    });
    expect(result.error).toBeUndefined();
    if (withConfig) expect(readFileSync(configPath, 'utf-8')).toBe(sentinel);
    expect(readdirSync(home)).toEqual(withConfig ? ['.config'] : []);
    return result;
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

describe('built CLI dispatch with noninteractive stdin', () => {
  it.each([['--help'], ['-h'], ['mcp', '--help'], ['set-activity', '--help']])(
    'prints help without loading configuration (%j)',
    (...args) => {
      const result = runCli(args);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain('Usage:');
      expect(result.stdout).toContain('set-activity');
      expect(result.stdout).toContain('mcp');
      expect(result.stdout).toContain('--sse');
      expect(result.stdout).toContain('--port');
      expect(result.stderr).toBe('');
    },
    15_000,
  );

  it('does not create configuration when help has a clean home', () => {
    const result = runCli(['--help'], false);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Usage:');
  }, 15_000);

  it.each([
    ['unknown-command'],
    ['--unknown'],
    ['--sse'],
    ['mcp', '--unknown'],
    ['mcp', '--sse', '--port'],
    ['mcp', '--sse', '--port', '3100abc'],
    ['mcp', '--sse', '--port', '0'],
    ['mcp', '--sse', '--port', '65536'],
    ['mcp', '--port', '3100'],
    ['set-activity', '--unknown'],
    ['set-activity'],
  ])('rejects invalid arguments before loading config (%j)', (...args) => {
    const result = runCli(args);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Usage:');
    expect(result.stderr).not.toContain('Invalid config');
    expect(result.stdout).not.toContain('Starting in headless mode');
  }, 15_000);
  it.each([
    { args: [], marker: 'Starting in headless mode' },
    { args: ['mcp'], marker: '' },
    { args: ['mcp', '--sse', '--port', '4222'], marker: '' },
    { args: ['set-activity', '{"state":"Test"}'], marker: '' },
  ])('still dispatches valid arguments ($args) to the isolated runtime', ({ args, marker }) => {
    const result = runCli(args);
    // The deliberately malformed test config stops before any RPC connection,
    // server start or systemctl operation. This also checks the lazy chunks.
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Invalid config');
    if (marker) expect(result.stdout).toContain(marker);
    else expect(result.stdout).toBe('');
  }, 15_000);

});
