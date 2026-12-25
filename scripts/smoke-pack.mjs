#!/usr/bin/env node
// Packs the CLI, installs the tarball in an empty project and checks that it
// runs. Uses a temporary home and needs no Discord client.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const work = mkdtempSync(join(tmpdir(), 'rpcraft-smoke-'));
const home = join(work, 'home');
const project = join(work, 'project');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const shell = process.platform === 'win32';
const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_RUNTIME_DIR: home, TMPDIR: home, TEMP: home, TMP: home };

function check(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`ok  ${message}`);
}

/** Speaks MCP over stdio, so the check covers the runtime dependencies too. */
function listTools(cli) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [cli, 'mcp'], { env, stdio: ['pipe', 'pipe', 'ignore'] });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('MCP server did not answer in 15 seconds'));
    }, 15_000);
    let output = '';
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const reply = output.split('\n').slice(0, -1).map((line) => JSON.parse(line)).find(({ id }) => id === 2);
      if (!reply) return;
      clearTimeout(timer);
      child.kill();
      resolvePromise(reply.result.tools.map(({ name }) => name));
    });
    child.on('error', reject);
    const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    send({
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } },
    });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
  });
}

try {
  mkdirSync(home);
  mkdirSync(project);
  writeFileSync(join(project, 'package.json'), '{"private":true}');

  const packed = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', work], {
    cwd: root,
    encoding: 'utf8',
    shell,
  });
  const [{ filename, files }] = JSON.parse(packed);
  const names = files.map(({ path }) => path);
  check(names.includes('dist/index.js'), `tarball ${filename} includes the build`);
  check(!names.some((path) => path.startsWith('src/') || path.startsWith('web/')), 'tarball leaves out the sources');

  execFileSync('npm', ['install', '--engine-strict', '--omit=dev', '--no-audit', '--no-fund', join(work, filename)], {
    cwd: project,
    stdio: 'inherit',
    shell,
  });
  const packageDir = join(project, 'node_modules', '@rpcraft', 'cli');
  check(JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8')).version === version, `installed ${version}`);

  const bin = join(project, 'node_modules', '.bin', shell ? 'rpc-tui.cmd' : 'rpc-tui');
  const help = spawnSync(bin, ['--help'], { env, encoding: 'utf8', shell });
  check(help.status === 0 && help.stdout.includes('Usage:'), 'rpc-tui --help exits 0 on a clean install');
  const unknown = spawnSync(bin, ['nope'], { env, encoding: 'utf8', shell });
  check(unknown.status === 1, 'rpc-tui rejects an unknown command');

  const tools = await listTools(join(packageDir, 'dist', 'index.js'));
  check(tools.includes('set_activity') && tools.includes('get_status'), `MCP server answers with ${tools.length} tools`);
  console.log(`\nSmoke test passed on Node ${process.version}`);
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
