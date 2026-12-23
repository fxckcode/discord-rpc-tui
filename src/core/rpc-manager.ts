import { EventEmitter } from 'node:events';
import { Client, CUSTOM_RPC_ERROR_CODE } from '@xhayper/discord-rpc';
import type { ActivityConfig, ConnectionStatus, RepoButtonConfig } from '../types/index.js';
import { injectRepoButton } from './activity-utils.js';
import { getIpcPathList } from './ipc-paths.js';

/**
 * Extra wait for READY once login() times out. Discord answers about two
 * handshakes at once and holds the next ones for ~30s, past the library's 10s.
 */
const LATE_READY_TIMEOUT_MS = 35_000;

export declare interface RPCManager {
  on(event: 'connected', listener: () => void): this;
  on(event: 'disconnected', listener: () => void): this;
  on(event: 'activity-set', listener: (profileName: string) => void): this;
  on(event: 'error', listener: (error: Error) => void): this;
  on(event: 'reconnecting', listener: (attempt: number) => void): this;
  on(event: 'status-change', listener: (status: ConnectionStatus) => void): this;
}

export class RPCManager extends EventEmitter {
  private client: Client | null = null;
  private clientId: string = '';
  private reconnectAttempt = 0;
  private maxReconnectDelay = 30000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;
  /** True once Discord answered the handshake of the current client. */
  private handshakeDone = false;
  private pendingConnect: Promise<void> | null = null;
  /** Bumped by every request that replaces the previous one; stale work stops. */
  private generation = 0;
  private _status: ConnectionStatus = 'disconnected';
  private repoButtonConfig: RepoButtonConfig | null = null;

  get status(): ConnectionStatus {
    return this._status;
  }

  private setStatus(status: ConnectionStatus): void {
    this._status = status;
    this.emit('status-change', status);
  }

  setRepoButtonConfig(config: RepoButtonConfig | null): void {
    this.repoButtonConfig = config;
  }

  async connect(clientId: string): Promise<void> {
    const sameApp = clientId === this.clientId;
    this.clientId = clientId;
    this.destroyed = false;
    this.clearReconnectTimer();

    // A second handshake would only queue behind the first one.
    if (sameApp && this.pendingConnect) return this.pendingConnect;

    const generation = ++this.generation;

    // disconnect() keeps the socket open, so coming back needs no handshake.
    if (sameApp && this.handshakeDone && this.client?.isConnected) {
      this.onReady();
      return;
    }

    const pending = this.openClient(clientId, generation).finally(() => {
      if (this.pendingConnect === pending) this.pendingConnect = null;
    });
    this.pendingConnect = pending;
    return pending;
  }

  private async openClient(clientId: string, generation: number): Promise<void> {
    this.setStatus('connecting');
    await this.closeClient();
    if (generation !== this.generation) return;

    let client: Client | null = null;
    try {
      client = new Client({
        clientId,
        transport: { type: 'ipc', pathList: getIpcPathList(process.platform, process.env) },
      });
      this.client = client;
      const current = client;

      client.on('disconnected', () => {
        if (this.client !== current) return;
        this.handshakeDone = false;
        // The user asked to stay disconnected.
        if (this.destroyed) return;
        this.setStatus('disconnected');
        this.emit('disconnected');
        this.scheduleReconnect();
      });

      await this.handshake(client);
      // disconnect() or a newer connect() may have replaced this request meanwhile.
      if (generation !== this.generation) return;
      this.handshakeDone = true;
      this.onReady();
    } catch (error) {
      if (generation !== this.generation) return;
      await this.closeClient();
      if (generation !== this.generation) return;
      this.setStatus('disconnected');
      this.emit('error', error as Error);
      this.scheduleReconnect();
    }
  }

  /** login() that keeps listening when Discord answers after the library gave up. */
  private async handshake(client: Client): Promise<void> {
    let stopWaiting = () => {};
    const late = new Promise<boolean>((resolve) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let settled = false;
      const onConnected = () => finish(true);
      const onClose = () => finish(false);
      const finish = (answered: boolean) => {
        settled = true;
        clearTimeout(timer);
        client.off('connected', onConnected);
        client.transport.off('close', onClose);
        resolve(answered);
      };
      stopWaiting = () => {
        // The socket may already be closed; a timer would only delay process exit.
        if (!settled) timer = setTimeout(() => finish(false), LATE_READY_TIMEOUT_MS);
      };
      client.on('connected', onConnected);
      client.transport.on('close', onClose);
    });

    try {
      // login() connects and resolves once READY arrives, as no auth scopes are needed.
      await client.login();
    } catch (error) {
      if ((error as { code?: number }).code !== CUSTOM_RPC_ERROR_CODE.CONNECTION_TIMEOUT) throw error;
      stopWaiting();
      if (!(await late)) throw error;
    }
  }

  private onReady(): void {
    this.reconnectAttempt = 0;
    this.setStatus('connected');
    this.emit('connected');
  }

  /** Clears the activity and stops reconnecting, but keeps the socket for a later connect(). */
  async disconnect(): Promise<void> {
    const generation = this.supersede();
    this.destroyed = true;
    this.clearReconnectTimer();
    const open = this.handshakeDone && this.client?.isConnected ? this.client : null;
    // Set first, so no activity can be sent after the one being cleared.
    this.setStatus('disconnected');

    if (!open) return this.closeClient();
    try {
      await open.user?.clearActivity();
    } catch {
      // Closing the socket also removes the activity, unless a newer connect() reused it.
      if (generation === this.generation) await this.closeClient();
    }
  }

  private supersede(): number {
    this.pendingConnect = null;
    return ++this.generation;
  }

  private async closeClient(): Promise<void> {
    const client = this.client;
    if (!client) return;
    this.client = null;
    this.handshakeDone = false;
    try {
      await client.destroy();
    } catch {
      // ignore destroy errors
    }
  }

  async setActivity(activity: ActivityConfig, profileName?: string): Promise<void> {
    if (!this.client || this._status !== 'connected') {
      throw new Error('Not connected to Discord');
    }

    // Inject repo button if configured (respects Discord's 2-button max)
    const finalActivity = injectRepoButton(activity, this.repoButtonConfig);

    const rpcActivity: Record<string, unknown> = {};

    // name is the title shown on Discord (e.g., "Playing {name}")
    if (finalActivity.name) rpcActivity.name = finalActivity.name;
    if (finalActivity.state) rpcActivity.state = finalActivity.state;
    if (finalActivity.details) rpcActivity.details = finalActivity.details;
    if (finalActivity.type !== undefined) rpcActivity.type = finalActivity.type;

    // Handle timestamps
    if (finalActivity.startTimestamp === true) {
      rpcActivity.startTimestamp = Date.now();
    } else if (typeof finalActivity.startTimestamp === 'number') {
      rpcActivity.startTimestamp = finalActivity.startTimestamp;
    }
    if (finalActivity.endTimestamp) {
      rpcActivity.endTimestamp = finalActivity.endTimestamp;
    }

    // Discord's large_image and small_image take an uploaded asset name or an
    // external URL as is. large_url is a different field: the link that opens
    // when someone clicks the image, so the picture must not go there.
    const largeImage = finalActivity.largeImageUrl ?? finalActivity.largeImageKey;
    if (largeImage) rpcActivity.largeImageKey = largeImage;
    if (finalActivity.largeImageText) rpcActivity.largeImageText = finalActivity.largeImageText;

    const smallImage = finalActivity.smallImageUrl ?? finalActivity.smallImageKey;
    if (smallImage) rpcActivity.smallImageKey = smallImage;
    if (finalActivity.smallImageText) rpcActivity.smallImageText = finalActivity.smallImageText;

    // Buttons (max 2)
    if (finalActivity.buttons && finalActivity.buttons.length > 0) {
      rpcActivity.buttons = finalActivity.buttons.slice(0, 2);
    }
    // instance must be false for non-game activities
    rpcActivity.instance = false;

    try {
      await this.client.user?.setActivity(rpcActivity);

      this.emit('activity-set', profileName ?? 'unknown');
    } catch (error) {
      this.emit('error', error as Error);
      throw error;
    }
  }

  private clearReconnectTimer(): void {
    if (!this.reconnectTimer) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
  }

  private scheduleReconnect(): void {
    // A failed login can both reject and emit "disconnected"; keep a single timer.
    if (this.destroyed || this.reconnectTimer) return;

    const delay = Math.min(
      1000 * Math.pow(2, this.reconnectAttempt),
      this.maxReconnectDelay,
    );

    this.reconnectAttempt++;
    this.setStatus('reconnecting');
    this.emit('reconnecting', this.reconnectAttempt);

    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.destroyed) return;
      try {
        await this.connect(this.clientId);
      } catch {
        this.scheduleReconnect();
      }
    }, delay);
  }

  async destroy(): Promise<void> {
    this.supersede();
    this.destroyed = true;

    this.clearReconnectTimer();
    await this.closeClient();
    this.setStatus('disconnected');
    this.removeAllListeners();
  }
}
