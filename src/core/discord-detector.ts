import { accessSync, constants, readdirSync } from 'node:fs';
import { EventEmitter } from 'node:events';
import { getIpcSocketPaths, WINDOWS_PIPE_DIR } from './ipc-paths.js';

/** `unknown` means this platform gives no way to check, not that Discord is closed. */
export type DiscordAvailability = 'running' | 'closed' | 'unknown';

export declare interface DiscordDetector {
  on(event: 'discord-on', listener: () => void): this;
  on(event: 'discord-off', listener: () => void): this;
}

export class DiscordDetector extends EventEmitter {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private wasRunning = false;
  private pollIntervalMs: number;

  constructor(pollIntervalMs = 5000) {
    super();
    this.pollIntervalMs = pollIntervalMs;
  }

  /** Checks the same IPC locations that RPCManager connects to. */
  getAvailability(): DiscordAvailability {
    if (process.platform === 'win32') {
      try {
        return readdirSync(WINDOWS_PIPE_DIR).some((name) => /^discord-ipc-\d$/.test(name))
          ? 'running'
          : 'closed';
      } catch {
        return 'unknown';
      }
    }

    const paths = getIpcSocketPaths(process.platform, process.env);
    if (paths.length === 0) return 'unknown';

    const isFound = paths.some((socketPath) => {
      try {
        accessSync(socketPath, constants.R_OK | constants.W_OK);
        return true;
      } catch {
        return false;
      }
    });
    return isFound ? 'running' : 'closed';
  }

  isDiscordRunning(): boolean {
    return this.getAvailability() === 'running';
  }

  startPolling(): void {
    if (this.intervalId) return;

    // Immediate first check
    this.wasRunning = this.isDiscordRunning();

    this.intervalId = setInterval(() => {
      const running = this.isDiscordRunning();
      if (running && !this.wasRunning) {
        this.wasRunning = true;
        this.emit('discord-on');
      } else if (!running && this.wasRunning) {
        this.wasRunning = false;
        this.emit('discord-off');
      }
    }, this.pollIntervalMs);
  }

  stopPolling(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  destroy(): void {
    this.stopPolling();
    this.removeAllListeners();
  }
}
