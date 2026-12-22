import { ActivityRotator } from './activity-rotator.js';
import type { RPCManager } from './rpc-manager.js';
import type { Config } from '../types/index.js';

export interface HeadlessLogger {
  info: (message: string) => void;
  error: (message: string) => void;
}

export interface HeadlessRunner {
  stop: () => void;
}

/**
 * Applies the configured profiles without a terminal.
 *
 * It rotates at the same interval as the TUI. Rotation only runs while Discord
 * is connected and resumes on the profile that was showing before a disconnect.
 */
export function startHeadlessRotation(
  config: Pick<Config, 'profiles' | 'rotationInterval'>,
  rpcManager: RPCManager,
  logger: HeadlessLogger,
): HeadlessRunner {
  const rotator = new ActivityRotator(config.profiles.length);
  let current = 0;

  const apply = () => {
    const profile = config.profiles[current];
    if (!profile) return;
    rpcManager.setActivity(profile.activity, profile.name).catch((error: Error) => {
      logger.error(`Failed to set activity: ${error.message}`);
    });
  };

  const handleRotate = (index: number) => {
    current = index;
    apply();
  };

  const handleConnected = () => {
    logger.info('Connected to Discord');
    apply();
    // start() ignores repeated calls, so a second "connected" never adds a timer.
    rotator.start(config.rotationInterval);
  };

  const handleDisconnected = () => {
    logger.info('Disconnected');
    rotator.stop();
  };

  rotator.on('rotate', handleRotate);
  rpcManager.on('connected', handleConnected);
  rpcManager.on('disconnected', handleDisconnected);

  return {
    stop: () => {
      rpcManager.removeListener('connected', handleConnected);
      rpcManager.removeListener('disconnected', handleDisconnected);
      rotator.destroy();
    },
  };
}
