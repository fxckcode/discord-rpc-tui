import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startHeadlessRotation } from '../core/headless.js';
import type { RPCManager } from '../core/rpc-manager.js';

const profiles = ['One', 'Two', 'Three'].map((name) => ({ name, activity: { state: name } }));
const logger = { info: vi.fn(), error: vi.fn() };

function setup(rotationInterval: number, count = profiles.length) {
  const setActivity = vi.fn().mockResolvedValue(undefined);
  const rpc = Object.assign(new EventEmitter(), { setActivity }) as unknown as RPCManager;
  const runner = startHeadlessRotation({ profiles: profiles.slice(0, count), rotationInterval }, rpc, logger);
  const applied = () => setActivity.mock.calls.map(([, name]) => name);
  return { rpc, runner, applied, setActivity };
}

describe('headless rotation', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('applies the first profile on connection and rotates at the configured interval', () => {
    const { rpc, applied } = setup(60);
    expect(applied()).toEqual([]);
    rpc.emit('connected');
    expect(applied()).toEqual(['One']);
    vi.advanceTimersByTime(59_000);
    expect(applied()).toEqual(['One']);
    vi.advanceTimersByTime(121_000);
    expect(applied()).toEqual(['One', 'Two', 'Three', 'One']);
  });

  it.each([
    { label: 'zero interval', interval: 0, count: 3 },
    { label: 'single profile', interval: 60, count: 1 },
  ])('does not start a timer with a $label', ({ interval, count }) => {
    const { rpc, applied } = setup(interval, count);
    rpc.emit('connected');
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(600_000);
    expect(applied()).toEqual(['One']);
  });

  it('pauses while disconnected and resumes the same profile with one timer', () => {
    const { rpc, applied } = setup(60);
    rpc.emit('connected');
    vi.advanceTimersByTime(60_000);
    rpc.emit('disconnected');
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(300_000);
    expect(applied()).toEqual(['One', 'Two']);

    rpc.emit('connected');
    rpc.emit('connected');
    expect(vi.getTimerCount()).toBe(1);
    expect(applied()).toEqual(['One', 'Two', 'Two', 'Two']);
    vi.advanceTimersByTime(60_000);
    expect(applied().at(-1)).toBe('Three');
  });

  it('stops the timer and ignores later connections on shutdown', () => {
    const { rpc, runner, applied } = setup(60);
    rpc.emit('connected');
    runner.stop();
    expect(vi.getTimerCount()).toBe(0);
    rpc.emit('connected');
    vi.advanceTimersByTime(300_000);
    expect(applied()).toEqual(['One']);
  });

  it('reports a rejected activity without stopping the rotation', async () => {
    const { rpc, setActivity } = setup(60);
    setActivity.mockRejectedValueOnce(new Error('rate limited'));
    rpc.emit('connected');
    await vi.advanceTimersByTimeAsync(0);
    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('rate limited'));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(setActivity).toHaveBeenCalledTimes(2);
  });
});
