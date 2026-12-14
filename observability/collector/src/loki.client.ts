import type { LokiStream } from "./loki-stream.ts";

/** Envoi de lignes à Loki par son API push. */
export class LokiClient {
  private readonly lokiUrl: string;

  constructor(lokiUrl: string) {
    this.lokiUrl = lokiUrl;
  }

  async push(streams: readonly LokiStream[]): Promise<void> {
    if (streams.length === 0) {
      return;
    }
    const response = await fetch(`${this.lokiUrl}/loki/api/v1/push`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ streams }),
    });
    if (!response.ok) {
      throw new Error(`Loki : HTTP ${String(response.status)} ${(await response.text()).slice(0, 200)}`);
    }
  }
}
