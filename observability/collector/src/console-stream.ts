import type { ConsoleLine } from "./console-line.ts";
import { errorMessage, log } from "./log.ts";
import { parseSocketMessage } from "./parse-socket-message.ts";
import type { SocketMessage } from "./socket-message.ts";

const FIRST_RETRY_MS = 5_000;
const MAX_RETRY_MS = 5 * 60_000;

export type ConsoleHandler = (shard: string, lines: readonly ConsoleLine[]) => void;

/**
 * Abonnement à la console du compte par le websocket Screeps, avec reconnexion.
 * Protocole : `auth <token>`, réponse `auth ok`, puis `subscribe user:<id>/console`.
 */
export class ConsoleStream {
  private readonly socketUrl: string;
  private readonly token: string;
  private readonly fetchUserId: () => Promise<string>;
  private readonly onLines: ConsoleHandler;
  private readonly onConnectionChange: (connected: boolean) => void;
  private userId: string | undefined;
  private retryMs = FIRST_RETRY_MS;

  constructor(
    serverUrl: string,
    token: string,
    fetchUserId: () => Promise<string>,
    onLines: ConsoleHandler,
    onConnectionChange: (connected: boolean) => void,
  ) {
    this.socketUrl = `${serverUrl.replace(/^http/, "ws")}/socket/websocket`;
    this.token = token;
    this.fetchUserId = fetchUserId;
    this.onLines = onLines;
    this.onConnectionChange = onConnectionChange;
  }

  start(): void {
    void this.connect();
  }

  private async connect(): Promise<void> {
    try {
      this.userId ??= await this.fetchUserId();
    } catch (error: unknown) {
      log("error", "console.failed", { step: "user", err: errorMessage(error), retryInMs: this.retryMs });
      this.scheduleReconnect();
      return;
    }
    const userId: string = this.userId;
    const socket = new WebSocket(this.socketUrl);
    socket.addEventListener("open", () => {
      socket.send(`auth ${this.token}`);
    });
    socket.addEventListener("message", (event) => {
      if (typeof event.data !== "string") {
        return;
      }
      this.handle(socket, userId, event.data);
    });
    socket.addEventListener("error", () => {
      // Le détail arrive avec `close`, qui suit toujours `error`.
    });
    socket.addEventListener("close", (event) => {
      this.onConnectionChange(false);
      log("warn", "console.disconnected", {
        code: event.code,
        reason: event.reason,
        retryInMs: this.retryMs,
      });
      this.scheduleReconnect();
    });
  }

  private handle(socket: WebSocket, userId: string, frame: string): void {
    let message: SocketMessage;
    try {
      message = parseSocketMessage(frame);
    } catch (error: unknown) {
      log("warn", "console.frame.invalid", { err: errorMessage(error), frame: frame.slice(0, 200) });
      return;
    }
    switch (message.kind) {
      case "auth-ok":
        socket.send(`subscribe user:${userId}/console`);
        this.retryMs = FIRST_RETRY_MS;
        this.onConnectionChange(true);
        log("info", "console.connected", { url: this.socketUrl });
        return;
      case "auth-failed":
        log("error", "console.failed", { step: "auth", err: "token refusé ou sans le droit websocket" });
        socket.close();
        return;
      case "console":
        this.onLines(message.shard, message.lines);
        return;
      case "ignored":
        return;
    }
  }

  private scheduleReconnect(): void {
    const delay = this.retryMs;
    this.retryMs = Math.min(this.retryMs * 2, MAX_RETRY_MS);
    setTimeout(() => {
      void this.connect();
    }, delay);
  }
}
