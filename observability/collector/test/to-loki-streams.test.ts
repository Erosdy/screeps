import { describe, expect, it } from "vitest";
import { toLokiStreams } from "../src/to-loki-streams.ts";

describe("toLokiStreams", () => {
  it("regroupe les lignes par source et par niveau, dans l'ordre de réception", () => {
    const streams = toLokiStreams(
      "shard3",
      [
        { source: "log", text: "t=12 lvl=info evt=creep.purged creep=Bob" },
        { source: "log", text: "t=12 lvl=error evt=phase.failed phase=plan-tickets" },
        { source: "log", text: "t=12 lvl=info evt=creep.purged creep=Alice" },
        { source: "error", text: "TypeError: boom" },
        { source: "log", text: "message libre" },
      ],
      1_700_000_000_000,
    );

    expect(streams).toEqual([
      {
        stream: { app: "screeps", shard: "shard3", source: "log", lvl: "info" },
        values: [
          ["1700000000000000000", "t=12 lvl=info evt=creep.purged creep=Bob"],
          ["1700000000000000002", "t=12 lvl=info evt=creep.purged creep=Alice"],
        ],
      },
      {
        stream: { app: "screeps", shard: "shard3", source: "log", lvl: "error" },
        values: [["1700000000000000001", "t=12 lvl=error evt=phase.failed phase=plan-tickets"]],
      },
      {
        stream: { app: "screeps", shard: "shard3", source: "error", lvl: "error" },
        values: [["1700000000000000003", "TypeError: boom"]],
      },
      {
        stream: { app: "screeps", shard: "shard3", source: "log", lvl: "none" },
        values: [["1700000000000000004", "message libre"]],
      },
    ]);
  });
});
