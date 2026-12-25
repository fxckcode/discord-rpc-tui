import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const fixtures: string[] = [];

afterEach(() => {
  for (const fixture of fixtures.splice(0))
    rmSync(fixture, { recursive: true, force: true });
});

interface InstallOptions {
  args?: string[];
  input?: string;
  pnpm?: string;
  systemctl?: string;
}

const BUILD = 'if [ "${1:-}" = build ]; then mkdir -p dist; echo "// built" > dist/index.js; fi';

function installFixture({ args = [], input = "n\nn\n", pnpm = BUILD, systemctl = "" }: InstallOptions = {}) {
  const fixture = mkdtempSync(join(tmpdir(), "rpcraft-install-"));
  fixtures.push(fixture);
  const clone = join(fixture, "clone");
  const userHome = join(fixture, "user");
  const mockBin = join(fixture, "tools");
  const configDir = join(userHome, ".config", "discord-rpc-tui");
  mkdirSync(join(clone, "systemd"), { recursive: true });
  mkdirSync(mockBin);
  mkdirSync(configDir, { recursive: true });
  for (const file of [
    "install.sh",
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "systemd/discord-rpc-tui.service",
  ]) {
    cpSync(resolve(file), join(clone, file));
  }
  const config = JSON.stringify({
    clientId: "configured-before-install",
    profiles: [],
  });
  writeFileSync(join(configDir, "config.json"), config);
  function mock(name: string, body: string) {
    writeFileSync(join(mockBin, name), `#!/bin/bash\nset -eu\n${body}\n`, {
      mode: 0o755,
    });
  }
  mock("pnpm", pnpm);
  mock("node", 'printf "%s\\n" "$PWD" "$@"');
  mock("systemctl", 'printf "%s\\n" "$*" >> "$HOME/systemctl.log"\n' + systemctl);
  mock("uname", "echo Linux");
  const result = spawnSync("bash", [join(clone, "install.sh"), ...args], {
    cwd: clone,
    encoding: "utf8",
    input,
    env: {
      ...process.env,
      HOME: userHome,
      SHELL: "/bin/bash",
      PATH: `${mockBin}:${process.env.PATH}`,
    },
  });
  const installDir = join(userHome, ".local/share/discord-rpc-tui");
  return { clone, userHome, mockBin, configDir, config, installDir, result };
}

describe.runIf(process.platform === "linux")("source installer", () => {
  it("preserves configured Client ID and runs independently of clone and shell PATH", () => {
    const { clone, userHome, mockBin, configDir, config, installDir } =
      installFixture();
    expect(readFileSync(join(configDir, "config.json"), "utf8")).toBe(config);
    expect(readFileSync(join(userHome, "systemctl.log"), "utf8")).toBe(
      "--user daemon-reload\n",
    );
    const service = readFileSync(
      join(userHome, ".config/systemd/user/discord-rpc-tui.service"),
      "utf8",
    );
    expect(service).toContain(
      "ExecStart=%h/.local/share/discord-rpc-tui/bin/rpc-tui",
    );
    expect(service).not.toMatch(/\/home\/fxckcode|\/run\/user\/1000/);
    rmSync(clone, { recursive: true });
    const output = execFileSync(join(installDir, "bin/rpc-tui"), ["--help"], {
      env: { PATH: "/usr/bin:/bin" },
      encoding: "utf8",
    });
    expect(output).toBe(`${installDir}\ndist/index.js\n--help\n`);
    // Removing the old nvm version must not strand the installed launcher.
    rmSync(join(mockBin, "node"));
    const upgradedBin = join(
      userHome,
      ".nvm",
      "versions",
      "node",
      "v24.1.0",
      "bin",
    );
    mkdirSync(upgradedBin, { recursive: true });
    writeFileSync(
      join(upgradedBin, "node"),
      '#!/bin/bash\nprintf "upgraded\\n"\n',
      { mode: 0o755 },
    );
    writeFileSync(
      join(userHome, ".nvm", "nvm.sh"),
      `export PATH="${upgradedBin}:$PATH"\n`,
    );
    expect(
      execFileSync(join(installDir, "bin/rpc-tui"), ["--help"], {
        env: { HOME: userHome, PATH: "/usr/bin:/bin" },
        encoding: "utf8",
      }),
    ).toBe("upgraded\n");
  });

  it("uses the newest supported nvm Node without a default alias on a service PATH", () => {
    const { userHome, mockBin, installDir } = installFixture();
    rmSync(join(mockBin, "node"));
    const nvmDir = join(userHome, ".nvm");
    for (const version of [
      "v20.19.0",
      "v22.12.0",
      "v24.1.0",
      "v24.2.1",
      "v24.2.10",
    ]) {
      const bin = join(nvmDir, "versions/node", version, "bin");
      mkdirSync(bin, { recursive: true });
      writeFileSync(join(bin, "node"), `#!/bin/bash\necho ${version}\n`, {
        mode: 0o755,
      });
    }
    writeFileSync(join(nvmDir, "nvm.sh"), "nvm() { return 3; }\nreturn 3\n");
    expect(
      execFileSync(join(installDir, "bin/rpc-tui"), ["--help"], {
        env: { HOME: userHome, PATH: "/usr/bin:/bin" },
        encoding: "utf8",
      }),
    ).toBe("v24.2.10\n");
  });

  it.each([
    ["NPM_CONFIG_PREFIX makes nvm initialization fail", 'if [ -n "${NPM_CONFIG_PREFIX:-}" ]; then return 11; fi'],
    ["nvm selects an unsupported default", 'nvm() { export PATH="$NVM_DIR/versions/node/v22.11.0/bin:$PATH"; }'],
  ])("uses working PATH Node when %s", (_, init) => {
    const { userHome, mockBin, installDir } = installFixture();
    rmSync(join(mockBin, "node"));
    const nvmDir = join(userHome, ".nvm");
    const currentBin = join(userHome, "current-node/bin");
    const unsupportedBin = join(nvmDir, "versions/node/v22.11.0/bin");
    mkdirSync(unsupportedBin, { recursive: true });
    writeFileSync(join(unsupportedBin, "node"), "#!/bin/bash\nexit 1\n", {
      mode: 0o755,
    });
    mkdirSync(currentBin, { recursive: true });
    writeFileSync(join(nvmDir, "nvm.sh"), init);
    writeFileSync(join(currentBin, "node"), "#!/bin/bash\necho path-node\n", {
      mode: 0o755,
    });
    expect(
      execFileSync(join(installDir, "bin/rpc-tui"), ["--help"], {
        env: {
          HOME: userHome,
          NPM_CONFIG_PREFIX: "/custom-prefix",
          PATH: `${currentBin}:/usr/bin:/bin`,
        },
        encoding: "utf8",
      }),
    ).toBe("path-node\n");
  });

  it("honors a supported nvm default even when a newer release is installed", () => {
    const { userHome, mockBin, installDir } = installFixture();
    rmSync(join(mockBin, "node"));
    const nvmDir = join(userHome, ".nvm");
    for (const version of ["v22.12.0", "v24.2.0"]) {
      const bin = join(nvmDir, "versions/node", version, "bin");
      mkdirSync(bin, { recursive: true });
      writeFileSync(join(bin, "node"), `#!/bin/bash\necho ${version}\n`, { mode: 0o755 });
    }
    const defaultBin = join(nvmDir, "versions/node/v22.12.0/bin");
    writeFileSync(join(nvmDir, "nvm.sh"), `nvm() { export PATH="${defaultBin}:$PATH"; return 0; }\n`);
    expect(execFileSync(join(installDir, "bin/rpc-tui"), ["--help"], {
      env: { HOME: userHome, PATH: "/usr/bin:/bin" }, encoding: "utf8",
    })).toBe("v22.12.0\n");
  });

  it("starts the installed CLI from the unit, under a home directory of its own", () => {
    const { clone, userHome, installDir } = installFixture();
    rmSync(clone, { recursive: true });
    const unit = readFileSync(join(userHome, ".config/systemd/user/discord-rpc-tui.service"), "utf8");
    const execStart = unit.match(/^ExecStart=(.+)$/m)?.[1].replace("%h", userHome) ?? "";
    // The mocked node prints its working directory and arguments.
    expect(execFileSync(execStart, { env: { HOME: userHome, PATH: "/usr/bin:/bin" }, encoding: "utf8" }))
      .toBe(`${installDir}\ndist/index.js\n`);
  });

  it("installs a usable CLI without touching systemd when --no-service is passed", () => {
    const { userHome, installDir, result } = installFixture({ args: ["--no-service"], input: "" });
    expect(result.status).toBe(0);
    expect(existsSync(join(userHome, "systemctl.log"))).toBe(false);
    expect(existsSync(join(userHome, ".config/systemd"))).toBe(false);
    expect(existsSync(join(installDir, "bin/rpc-tui"))).toBe(true);
    expect(result.stdout).toContain("Service skipped");
  });

  it("does not enable or start the service when there is nobody to answer", () => {
    const { userHome, result } = installFixture({ input: "" });
    expect(result.status).toBe(0);
    expect(readFileSync(join(userHome, "systemctl.log"), "utf8")).toBe("--user daemon-reload\n");
  });

  it("fails and says so when the production dependencies cannot be installed", () => {
    const { result } = installFixture({
      pnpm: `${BUILD}\ncase " $* " in *" --prod "*) echo "registry unreachable" >&2; exit 1 ;; esac`,
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("registry unreachable");
    expect(result.stderr).toContain("Could not install the production dependencies");
    expect(result.stdout).not.toContain("Installation complete");
  });

  it("keeps the CLI and warns when the service cannot be set up", () => {
    const { result, installDir } = installFixture({ systemctl: "exit 1" });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("the service could not be set up");
    expect(existsSync(join(installDir, "bin/rpc-tui"))).toBe(true);
  });
});
