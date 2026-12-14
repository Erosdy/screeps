import { describe, expect, it } from "vitest";
import { readCollectorConfig } from "../src/collector-config.ts";

describe("readCollectorConfig", () => {
  it("applique les valeurs par défaut", () => {
    expect(readCollectorConfig({ SCREEPS_TOKEN: "abc", SCREEPS_SHARD: "shard3" })).toEqual({
      token: "abc",
      serverUrl: "https://screeps.com",
      shard: "shard3",
      segment: 90,
      pollIntervalSeconds: 20,
      lokiUrl: "http://loki:3100",
      port: 9100,
    });
  });

  it("retire le slash final des URL", () => {
    const config = readCollectorConfig({
      SCREEPS_TOKEN: "abc",
      SCREEPS_SHARD: "shardSeason",
      SCREEPS_URL: "http://localhost:21025/",
    });
    expect(config.serverUrl).toBe("http://localhost:21025");
  });

  it("nomme la variable manquante", () => {
    expect(() => readCollectorConfig({ SCREEPS_SHARD: "shard3" })).toThrow("SCREEPS_TOKEN");
    expect(() => readCollectorConfig({ SCREEPS_TOKEN: "abc", SCREEPS_SHARD: " " })).toThrow("SCREEPS_SHARD");
  });

  it("refuse un nombre invalide", () => {
    expect(() =>
      readCollectorConfig({ SCREEPS_TOKEN: "abc", SCREEPS_SHARD: "shard3", POLL_INTERVAL_SECONDS: "0" }),
    ).toThrow("POLL_INTERVAL_SECONDS");
  });
});
