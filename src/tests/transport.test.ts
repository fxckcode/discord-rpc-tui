import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RPCManager } from '../core/rpc-manager.js';
import { ConfigSchema } from '../core/config-manager.js';
import { getIpcSocketPaths } from '../core/ipc-paths.js';

const { created, state } = vi.hoisted(() => ({
  created: [] as { options: any; emit: (event: string) => void }[],
  state: { login: async (_client: any): Promise<void> => undefined },
}));

vi.mock('@xhayper/discord-rpc', async (importActual) => ({
  ...(await importActual<typeof import('@xhayper/discord-rpc')>()),
  Client: class extends EventEmitter {
    transport = new EventEmitter();
    constructor(public options: any) {
      super();
      created.push(this as any);
    }
    login() {
      return state.login(this);
    }
    async destroy() {}
  },
}));

describe('runtime transport', () => {
  let manager: RPCManager;

  beforeEach(() => {
    vi.useFakeTimers();
    created.length = 0;
    state.login = async () => undefined;
    manager = new RPCManager();
    manager.on('error', () => undefined);
  });

  afterEach(async () => {
    await manager.destroy();
    vi.useRealTimers();
  });

  it('connects over IPC using the same paths as detection', async () => {
    await manager.connect('123');
    const { transport } = created[0].options;
    expect(transport.type).toBe('ipc');
    if (process.platform !== 'win32') {
      const paths = transport.pathList.flatMap((entry: any) =>
        Array.from({ length: 10 }, (_, id) => entry.format(id)),
      );
      expect(paths).toEqual(getIpcSocketPaths(process.platform, process.env));
    }
  });

  it('schedules one reconnect when a failed login also emits disconnected', async () => {
    state.login = async (client) => {
      client.emit('disconnected');
      throw new Error('closed');
    };
    await manager.connect('123');
    expect(vi.getTimerCount()).toBe(1);
  });

  it('replaces a pending reconnect when connect is called by hand', async () => {
    state.login = async () => {
      throw new Error('closed');
    };
    await manager.connect('123');
    state.login = async () => undefined;
    await manager.connect('123');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects websocket with an actionable message and keeps ipc as the default', () => {
    const base = { clientId: '1', profiles: [{ name: 'A', activity: {} }] };
    expect(ConfigSchema.parse(base).transport).toBe('ipc');
    const result = ConfigSchema.safeParse({ ...base, transport: 'websocket' });
    expect(result.error?.issues[0].message).toContain('Set "transport": "ipc"');
  });
});
