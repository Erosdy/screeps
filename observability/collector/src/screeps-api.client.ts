import { decodeScreepsPayload } from "./decode-screeps-payload.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Appels HTTP à l'API Screeps, authentifiés par token. */
export class ScreepsApiClient {
  private readonly serverUrl: string;
  private readonly token: string;

  constructor(serverUrl: string, token: string) {
    this.serverUrl = serverUrl;
    this.token = token;
  }

  /** Identifiant du compte, nécessaire pour s'abonner à sa console. */
  async fetchUserId(): Promise<string> {
    const body: Record<string, unknown> = await this.get("/api/auth/me");
    const id: unknown = body["_id"];
    if (typeof id !== "string") {
      throw new Error("/api/auth/me : _id absent");
    }
    return id;
  }

  /** Contenu brut d'un memory segment, chaîne vide s'il n'a jamais été écrit. */
  async fetchSegment(segment: number, shard: string): Promise<string> {
    const query = new URLSearchParams({ segment: String(segment), shard });
    const body: Record<string, unknown> = await this.get(`/api/user/memory-segment?${query.toString()}`);
    const data: unknown = body["data"];
    if (data === null || data === undefined) {
      return "";
    }
    if (typeof data !== "string") {
      throw new Error("memory-segment : data n'est pas une chaîne");
    }
    return decodeScreepsPayload(data);
  }

  private async get(path: string): Promise<Record<string, unknown>> {
    const response = await fetch(`${this.serverUrl}${path}`, { headers: { "X-Token": this.token } });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${path} : HTTP ${String(response.status)} ${text.slice(0, 200)}`);
    }
    const body: unknown = JSON.parse(text);
    if (!isRecord(body) || body["ok"] !== 1) {
      throw new Error(`${path} : réponse en échec ${text.slice(0, 200)}`);
    }
    return body;
  }
}
