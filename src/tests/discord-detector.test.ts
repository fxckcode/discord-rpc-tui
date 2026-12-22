import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DiscordDetector } from '../core/discord-detector.js';

// Mock fs.accessSync using vi.fn() so it's a proper mock function
vi.mock('node:fs', () => ({
  accessSync: vi.fn(),
  readdirSync: vi.fn(),
  constants: { R_OK: 4, W_OK: 2 },
}));

// Mock XDG_RUNTIME_DIR
const ORIGINAL_XDG = process.env.XDG_RUNTIME_DIR;

describe('DiscordDetector', () => {
  let detector: DiscordDetector;
  let accessSync: ReturnType<typeof vi.fn>;

  const originalPlatform = process.platform;
  const setPlatform = (value: string) => Object.defineProperty(process, 'platform', { value });

  beforeEach(async () => {
    vi.useFakeTimers();
    setPlatform('linux');
    // Clear any XDG_RUNTIME_DIR for deterministic tests
    delete process.env.XDG_RUNTIME_DIR;
    detector = new DiscordDetector(1000); // 1s polling
    const fs = await import('node:fs');
    accessSync = fs.accessSync as ReturnType<typeof vi.fn>;
  });

  afterEach(() => {
    detector.destroy();
    vi.useRealTimers();
    setPlatform(originalPlatform);
    vi.unstubAllEnvs();
    if (ORIGINAL_XDG) process.env.XDG_RUNTIME_DIR = ORIGINAL_XDG;
  });

  describe('isDiscordRunning', () => {
    it('should return true when socket is accessible', () => {
      accessSync.mockImplementation(() => undefined); // no throw = accessible
      expect(detector.isDiscordRunning()).toBe(true);
    });

    it('should return false when no socket is accessible', () => {
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); });
      expect(detector.isDiscordRunning()).toBe(false);
    });

    it('should try multiple socket paths', () => {
      accessSync
        .mockImplementationOnce(() => { throw new Error('ENOENT'); }) // first path fails
        .mockImplementationOnce(() => undefined); // second path succeeds

      expect(detector.isDiscordRunning()).toBe(true);
      expect(accessSync.mock.calls.length).toBeGreaterThanOrEqual(2);
    });

    it('should use XDG_RUNTIME_DIR when set', () => {
      process.env.XDG_RUNTIME_DIR = '/run/user/1000';
      const freshDetector = new DiscordDetector(1000);

      freshDetector.isDiscordRunning();
      expect(accessSync).toHaveBeenCalledWith(
        '/run/user/1000/discord-ipc-0',
        expect.anything(),
      );
      freshDetector.destroy();
    });
  });

  describe('supported IPC locations', () => {
    const onlyAt = (path: string) =>
      accessSync.mockImplementation((candidate: string) => {
        if (candidate !== path) throw new Error('ENOENT');
      });

    it.each([
      ['linux', '/run/user/1000/discord-ipc-0'],
      ['linux', '/run/user/1000/discord-ipc-3'],
      ['linux', '/run/user/1000/snap.discord/discord-ipc-0'],
      ['linux', '/run/user/1000/app/com.discordapp.Discord/discord-ipc-9'],
      ['linux', '/tmp/app/com.discordapp.Discord/discord-ipc-1'],
    ])('should find the %s socket at %s', (platform, path) => {
      setPlatform(platform);
      vi.stubEnv('XDG_RUNTIME_DIR', '/run/user/1000');
      onlyAt(path);
      expect(detector.getAvailability()).toBe('running');
    });

    it('should use TMPDIR on macOS', () => {
      setPlatform('darwin');
      vi.stubEnv('TMPDIR', '/var/folders/ab/T/');
      onlyAt('/var/folders/ab/T/discord-ipc-1');
      expect(detector.getAvailability()).toBe('running');
      onlyAt('/var/folders/ab/T/snap.discord/discord-ipc-0');
      expect(detector.getAvailability()).toBe('closed');
    });

    it('should look for named pipes on Windows', async () => {
      setPlatform('win32');
      const { readdirSync } = await import('node:fs');
      const pipes = vi.mocked(readdirSync) as unknown as ReturnType<typeof vi.fn>;
      pipes.mockReturnValue(['lsass', 'discord-ipc-2']);
      expect(detector.getAvailability()).toBe('running');
      pipes.mockReturnValue(['lsass']);
      expect(detector.getAvailability()).toBe('closed');
      pipes.mockImplementation(() => {
        throw new Error('EPERM');
      });
      expect(detector.getAvailability()).toBe('unknown');
    });

    it('should report unknown on a platform without a known location', () => {
      setPlatform('aix');
      expect(detector.getAvailability()).toBe('unknown');
      expect(detector.isDiscordRunning()).toBe(false);
    });
  });

  describe('startPolling / stopPolling', () => {
    it('should call isDiscordRunning immediately on startPolling (first check)', () => {
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); });

      const spy = vi.spyOn(detector, 'isDiscordRunning');
      detector.startPolling();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit discord-on when Discord becomes available', () => {
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); });

      const discordOnSpy = vi.fn();
      detector.on('discord-on', discordOnSpy);
      detector.startPolling();

      // Now Discord comes online
      accessSync.mockImplementation(() => undefined);
      vi.advanceTimersByTime(1000); // one poll cycle

      expect(discordOnSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit discord-off when Discord goes offline', () => {
      accessSync.mockImplementation(() => undefined);

      const discordOffSpy = vi.fn();
      detector.on('discord-off', discordOffSpy);
      detector.startPolling();

      // Discord goes offline
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); });
      vi.advanceTimersByTime(1000);

      expect(discordOffSpy).toHaveBeenCalledTimes(1);
    });

    it('should not emit if state has not changed', () => {
      accessSync.mockImplementation(() => undefined); // always online

      const discordOnSpy = vi.fn();
      const discordOffSpy = vi.fn();
      detector.on('discord-on', discordOnSpy);
      detector.on('discord-off', discordOffSpy);

      detector.startPolling();
      vi.advanceTimersByTime(5000); // 5 poll cycles, same state

      expect(discordOnSpy).not.toHaveBeenCalled();
      expect(discordOffSpy).not.toHaveBeenCalled();
    });

    it('should stop polling when stopPolling is called', () => {
      accessSync.mockImplementation(() => undefined);

      const spy = vi.spyOn(detector, 'isDiscordRunning');
      detector.startPolling();
      detector.stopPolling();

      spy.mockClear();
      vi.advanceTimersByTime(5000);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should be safe to call startPolling multiple times', () => {
      detector.startPolling();
      detector.startPolling(); // second call should no-op
      detector.stopPolling();
    });

    it('should detect offline → online → offline transitions', () => {
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); }); // offline

      const discordOnSpy = vi.fn();
      const discordOffSpy = vi.fn();
      detector.on('discord-on', discordOnSpy);
      detector.on('discord-off', discordOffSpy);

      detector.startPolling();

      // Goes online
      accessSync.mockImplementation(() => undefined);
      vi.advanceTimersByTime(2000);

      expect(discordOnSpy).toHaveBeenCalledTimes(1);
      expect(discordOffSpy).not.toHaveBeenCalled();

      // Goes offline again
      accessSync.mockImplementation(() => { throw new Error('ENOENT'); });
      vi.advanceTimersByTime(2000);

      expect(discordOffSpy).toHaveBeenCalledTimes(1);
      expect(discordOnSpy).toHaveBeenCalledTimes(1);
    });
  });
});
