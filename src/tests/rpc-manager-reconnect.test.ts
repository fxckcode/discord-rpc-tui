import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { RPCManager } from '../core/rpc-manager.js';

// Discord answers about two handshakes at once and holds the next ones for ~30s,
// while the library gives up on login() after 10s. These tests model both sides.
const fake = vi.hoisted(() => ({
  clients: [] as any[],
  login: null as null | ((client: any) => Promise<void>),
}));

vi.mock('@xhayper/discord-rpc', async (importActual) => {
  const actual = await importActual<typeof import('@xhayper/discord-rpc')>();
  const { EventEmitter: Emitter } = await import('node:events');
  class FakeClient extends Emitter {
    isConnected = false;
    transport = new Emitter();
    user = { setActivity: vi.fn(async () => {}), clearActivity: vi.fn(async () => {}) };
    login = vi.fn(async () => {
      if (fake.login) return fake.login(this);
      this.answer();
      this.emit('ready');
    });
    destroy = vi.fn(async () => {
      this.isConnected = false;
      this.transport.emit('close', 'Closed by client');
    });
    answer() {
      this.isConnected = true;
      this.emit('connected');
    }
    constructor() {
      super();
      fake.clients.push(this);
    }
  }
  return { ...actual, Client: FakeClient };
});

function slowHandshake(): Promise<void> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(Object.assign(new Error('Connection timed out'), { code: 1 })), 10_000);
  });
}

describe('RPCManager reconnect', () => {
  let manager: RPCManager;
  let errors: Error[];

  beforeEach(() => {
    vi.useFakeTimers();
    fake.clients.length = 0;
    fake.login = null;
    errors = [];
    manager = new RPCManager();
    manager.on('error', (error) => errors.push(error));
  });

  afterEach(async () => {
    await manager.destroy();
    vi.useRealTimers();
  });

  it('should reuse the open socket on connect after disconnect', async () => {
    const statuses: string[] = [];
    manager.on('status-change', (status) => statuses.push(status));
    await manager.connect('app');

    await manager.disconnect();
    expect(manager.status).toBe('disconnected');
    expect(fake.clients[0].user.clearActivity).toHaveBeenCalledTimes(1);
    expect(fake.clients[0].destroy).not.toHaveBeenCalled();

    await manager.connect('app');
    await manager.setActivity({ state: 'back' });
    expect(manager.status).toBe('connected');
    expect(fake.clients).toHaveLength(1);
    expect(statuses.at(-1)).toBe('connected');
  });

  it('should stay disconnected when the socket drops after disconnect', async () => {
    await manager.connect('app');
    await manager.disconnect();

    fake.clients[0].isConnected = false;
    fake.clients[0].emit('disconnected');
    await vi.advanceTimersByTimeAsync(60_000);

    expect(manager.status).toBe('disconnected');
    expect(fake.clients).toHaveLength(1);
  });

  it('should keep waiting when Discord answers after the library timeout', async () => {
    fake.login = slowHandshake;
    const connecting = manager.connect('app');
    await vi.advanceTimersByTimeAsync(30_000);
    fake.clients[0].answer();
    await connecting;

    expect(manager.status).toBe('connected');
    expect(fake.clients).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  it('should close the socket and retry when Discord never answers', async () => {
    fake.login = slowHandshake;
    const connecting = manager.connect('app');
    await vi.advanceTimersByTimeAsync(45_000);
    await connecting;

    expect(errors.map((error) => error.message)).toEqual(['Connection timed out']);
    expect(fake.clients[0].destroy).toHaveBeenCalledTimes(1);
    expect(manager.status).toBe('reconnecting');
  });

  it('should share one handshake between concurrent connect calls', async () => {
    fake.login = slowHandshake;
    const first = manager.connect('app');
    const second = manager.connect('app');
    await vi.advanceTimersByTimeAsync(20_000);
    fake.clients[0].answer();
    await Promise.all([first, second]);

    expect(fake.clients).toHaveLength(1);
  });

  it('should cancel a pending handshake on disconnect', async () => {
    fake.login = slowHandshake;
    const connecting = manager.connect('app');
    await vi.advanceTimersByTimeAsync(0);
    await manager.disconnect();
    await vi.advanceTimersByTimeAsync(60_000);
    await connecting;

    expect(manager.status).toBe('disconnected');
    expect(fake.clients[0].destroy).toHaveBeenCalledTimes(1);
    expect(fake.clients).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  it.each(['disconnect', 'destroy'] as const)(
    'should leave no socket open when %s follows connect at once',
    async (stop) => {
      const connecting = manager.connect('app');
      await manager[stop]();
      await connecting;

      expect(fake.clients.filter((client) => client.isConnected)).toEqual([]);
      expect(manager.status).toBe('disconnected');
    },
  );

  it('should keep only the socket of the last app when the app changes at once', async () => {
    await Promise.all([manager.connect('first'), manager.connect('second')]);
    await manager.destroy();

    expect(fake.clients.filter((client) => client.isConnected)).toEqual([]);
  });

  it('should stay connected when connect arrives while disconnect is clearing', async () => {
    await manager.connect('app');
    const disconnecting = manager.disconnect();
    await manager.connect('app');
    await disconnecting;

    expect(manager.status).toBe('connected');
  });

  it('should reject an activity while disconnect is clearing', async () => {
    await manager.connect('app');
    const disconnecting = manager.disconnect();

    await expect(manager.setActivity({ state: 'late' })).rejects.toThrow('Not connected');
    await disconnecting;
    expect(fake.clients[0].user.setActivity).not.toHaveBeenCalled();
  });
});
