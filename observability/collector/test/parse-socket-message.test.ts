import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { parseSocketMessage } from "../src/parse-socket-message.ts";

const consoleFrame = (data: unknown): string => JSON.stringify(["user:abc/console", data]);

describe("parseSocketMessage", () => {
  it("reconnaît la réponse à l'authentification", () => {
    expect(parseSocketMessage("auth ok 123token")).toEqual({ kind: "auth-ok" });
    expect(parseSocketMessage("auth failed")).toEqual({ kind: "auth-failed" });
  });

  it("ignore les commandes du serveur", () => {
    expect(parseSocketMessage("time 1700000000000")).toEqual({ kind: "ignored" });
    expect(parseSocketMessage("protocol 14")).toEqual({ kind: "ignored" });
  });

  it("lit les logs, les résultats de commandes et les erreurs de la console", () => {
    const frame = consoleFrame({
      messages: { log: ["t=12 lvl=info evt=creep.purged creep=Bob"], results: ["42"] },
      shard: "shard3",
    });
    expect(parseSocketMessage(frame)).toEqual({
      kind: "console",
      shard: "shard3",
      lines: [
        { source: "log", text: "t=12 lvl=info evt=creep.purged creep=Bob" },
        { source: "result", text: "42" },
      ],
    });
    expect(parseSocketMessage(consoleFrame({ error: "TypeError: boom", shard: "shard3" }))).toEqual({
      kind: "console",
      shard: "shard3",
      lines: [{ source: "error", text: "TypeError: boom" }],
    });
  });

  it("décompresse les trames gz:", () => {
    const frame = consoleFrame({ messages: { log: ["t=1 lvl=warn evt=log.dropped"] }, shard: "shard3" });
    const compressed = `gz:${deflateSync(frame).toString("base64")}`;
    expect(parseSocketMessage(compressed)).toMatchObject({
      kind: "console",
      lines: [{ text: "t=1 lvl=warn evt=log.dropped" }],
    });
  });

  it("ignore les autres canaux", () => {
    expect(parseSocketMessage(JSON.stringify(["user:abc/cpu", { cpu: 5 }]))).toEqual({ kind: "ignored" });
  });
});
