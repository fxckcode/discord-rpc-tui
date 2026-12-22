import { posix } from 'node:path';

/** Discord opens the first free socket from 0 to 9, so every index is valid. */
export const IPC_SOCKET_COUNT = 10;

export const WINDOWS_PIPE_DIR = '\\\\.\\pipe\\';

type Env = Record<string, string | undefined>;

/** Linux packages that expose the socket in a subfolder of the runtime directory. */
const LINUX_SANDBOX_DIRS = ['snap.discord', posix.join('app', 'com.discordapp.Discord')];

const UNIX_PLATFORMS: NodeJS.Platform[] = ['darwin', 'linux', 'freebsd', 'openbsd', 'netbsd'];

/** Same precedence the RPC library uses to find the runtime directory. */
function runtimeDir(env: Env): string {
  return env.XDG_RUNTIME_DIR ?? env.TMPDIR ?? env.TMP ?? env.TEMP ?? '/tmp';
}

/** Directories that can hold a `discord-ipc-N` socket. Empty when the platform has no known location. */
export function getIpcDirectories(platform: NodeJS.Platform, env: Env): string[] {
  if (!UNIX_PLATFORMS.includes(platform)) return [];
  const base = runtimeDir(env);
  if (platform !== 'linux') return [base];
  const dirs = [base, ...LINUX_SANDBOX_DIRS.map((dir) => posix.join(base, dir))];
  // Snap and Flatpak also use /tmp when the runtime directory is not shared.
  if (base !== '/tmp') dirs.push(...LINUX_SANDBOX_DIRS.map((dir) => posix.join('/tmp', dir)));
  return dirs;
}

/** Every Unix socket path that both detection and the RPC connection try, in order. */
export function getIpcSocketPaths(platform: NodeJS.Platform, env: Env): string[] {
  return getIpcDirectories(platform, env).flatMap((dir) =>
    Array.from({ length: IPC_SOCKET_COUNT }, (_, id) => posix.join(dir, `discord-ipc-${id}`)),
  );
}

export interface IpcPathEntry {
  platform: NodeJS.Platform[];
  format: (id: number) => string;
}

/** The same locations in the format the RPC library expects, so detection and connection cannot drift. */
export function getIpcPathList(platform: NodeJS.Platform, env: Env): IpcPathEntry[] {
  if (platform === 'win32') {
    return [{ platform: ['win32'], format: (id) => `\\\\?\\pipe\\discord-ipc-${id}` }];
  }
  return getIpcDirectories(platform, env).map((dir) => ({
    platform: [platform],
    format: (id) => posix.join(dir, `discord-ipc-${id}`),
  }));
}
