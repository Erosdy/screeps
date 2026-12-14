import type { ConsoleLine } from "./console-line.ts";
import type { LokiStream } from "./loki-stream.ts";

/** Le niveau logfmt du bot (`lvl=warn`), seul champ promu en label : les autres se filtrent avec `| logfmt`. */
const LEVEL_FIELD = /(?:^|\s)lvl=([a-z]+)(?:\s|$)/;

const levelOf = (line: ConsoleLine): string => {
  if (line.source === "error") {
    return "error";
  }
  return LEVEL_FIELD.exec(line.text)?.[1] ?? "none";
};

/**
 * Regroupe les lignes d'un message console en flux Loki. Les labels restent peu nombreux (app, shard,
 * source, lvl) pour garder Loki rapide. Les lignes portent l'heure de réception, et un décalage d'une
 * nanoseconde par ligne garde leur ordre ; le tick du jeu reste dans le champ `t` de la ligne.
 */
export const toLokiStreams = (shard: string, lines: readonly ConsoleLine[], nowMs: number): LokiStream[] => {
  const streams = new Map<string, LokiStream>();
  const base = BigInt(nowMs) * 1_000_000n;
  lines.forEach((line, index) => {
    const labels = { app: "screeps", shard, source: line.source, lvl: levelOf(line) };
    const key = `${labels.source}|${labels.lvl}`;
    let stream: LokiStream | undefined = streams.get(key);
    if (stream === undefined) {
      stream = { stream: labels, values: [] };
      streams.set(key, stream);
    }
    stream.values.push([(base + BigInt(index)).toString(), line.text]);
  });
  return [...streams.values()];
};
