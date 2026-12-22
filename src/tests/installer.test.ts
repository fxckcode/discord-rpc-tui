import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const fixtures: string[] = [];

afterEach(() => {
  for (const fixture of fixtures.splice(0)) rmSync(fixture, { recursive: true, force: true });
});

describe.runIf(process.platform === 'linux')('source installer', () => {
  it('preserves configured Client ID and runs independently of clone and shell PATH', () => {
    const fixture = mkdtempSync(join(tmpdir(), 'rpcraft-install-'));
    fixtures.push(fixture);
    const clone = join(fixture, 'clone');
    const userHome = join(fixture, 'user');
    const mockBin = join(fixture, 'tools');
    const configDir = join(userHome, '.config', 'discord-rpc-tui');
    mkdirSync(join(clone, 'systemd'), { recursive: true });
    mkdirSync(mockBin);
    mkdirSync(configDir, { recursive: true });
    for (const file of ['install.sh', 'package.json', 'pnpm-lock.yaml', 'systemd/discord-rpc-tui.service']) {
      cpSync(resolve(file), join(clone, file));
    }
    const config = JSON.stringify({ clientId: 'configured-before-install', profiles: [] });
    writeFileSync(join(configDir, 'config.json'), config);
    function mock(name: string, body: string) {
      writeFileSync(join(mockBin, name), `#!/bin/bash\nset -eu\n${body}\n`, { mode: 0o755 });
    }
    mock('pnpm', 'if [ "${1:-}" = build ]; then mkdir -p dist; echo "// built" > dist/index.js; fi');
    mock('node', 'printf "%s\\n" "$PWD" "$@"');
    mock('systemctl', 'printf "%s\\n" "$*" >> "$HOME/systemctl.log"');
    mock('uname', 'echo Linux');
    execFileSync('bash', [join(clone, 'install.sh')], {
      cwd: clone,
      input: 'n\nn\n',
      env: { ...process.env, HOME: userHome, SHELL: '/bin/bash', PATH: `${mockBin}:${process.env.PATH}` },
    });
    expect(readFileSync(join(configDir, 'config.json'), 'utf8')).toBe(config);
    expect(readFileSync(join(userHome, 'systemctl.log'), 'utf8')).toBe('--user daemon-reload\n');
    const service = readFileSync(join(userHome, '.config/systemd/user/discord-rpc-tui.service'), 'utf8');
    expect(service).toContain('ExecStart=%h/.local/share/discord-rpc-tui/bin/rpc-tui');
    expect(service).not.toMatch(/\/home\/fxckcode|\/run\/user\/1000/);
    rmSync(clone, { recursive: true });
    const installDir = join(userHome, '.local/share/discord-rpc-tui');
    const output = execFileSync(join(installDir, 'bin/rpc-tui'), ['--help'], {
      env: { PATH: '/usr/bin:/bin' },
      encoding: 'utf8',
    });
    expect(output).toBe(`${installDir}\ndist/index.js\n--help\n`);
    // Removing the old nvm version must not strand the installed launcher.
    rmSync(join(mockBin, 'node'));
    const upgradedBin = join(userHome, '.nvm', 'versions', 'new', 'bin');
    mkdirSync(upgradedBin, { recursive: true });
    writeFileSync(join(upgradedBin, 'node'), '#!/bin/bash\nprintf "upgraded\\n"\n', { mode: 0o755 });
    writeFileSync(join(userHome, '.nvm', 'nvm.sh'), `export PATH="${upgradedBin}:$PATH"\n`);
    expect(execFileSync(join(installDir, 'bin/rpc-tui'), ['--help'], {
      env: { HOME: userHome, PATH: '/usr/bin:/bin' }, encoding: 'utf8',
    })).toBe('upgraded\n');
  });
});
