import type { ConsoleLine } from "./console-line.ts";
import { decodeScreepsPayload } from "./decode-screeps-payload.ts";
import type { SocketMessage } from "./socket-message.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const consoleLines = (data: Record<string, unknown>): ConsoleLine[] => {
  const lines: ConsoleLine[] = [];
  const messages: unknown = data["messages"];
  if (isRecord(messages)) {
    lines.push(...strings(messages["log"]).map((text): ConsoleLine => ({ source: "log", text })));
    lines.push(...strings(messages["results"]).map((text): ConsoleLine => ({ source: "result", text })));
  }
  const error: unknown = data["error"];
  if (typeof error === "string") {
    lines.push({ source: "error", text: error });
  }
  return lines;
};

/**
 * Lit une trame du websocket Screeps. Les trames texte (`auth ok`, `time`, `protocol`) sont des commandes ;
 * les autres sont un tableau JSON `[canal, données]`, parfois compressé (`gz:`).
 */
export const parseSocketMessage = (frame: string): SocketMessage => {
  if (frame.startsWith("auth ok")) {
    return { kind: "auth-ok" };
  }
  if (frame.startsWith("auth failed")) {
    return { kind: "auth-failed" };
  }
  const text = decodeScreepsPayload(frame);
  if (!text.startsWith("[")) {
    return { kind: "ignored" };
  }
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    return { kind: "ignored" };
  }
  const channel: unknown = parsed[0];
  const data: unknown = parsed[1];
  if (typeof channel !== "string" || !channel.endsWith("/console") || !isRecord(data)) {
    return { kind: "ignored" };
  }
  const shard: unknown = data["shard"];
  return { kind: "console", shard: typeof shard === "string" ? shard : "unknown", lines: consoleLines(data) };
};
