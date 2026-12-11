import { afterEach, describe, expect, it, vi } from "vitest";
import { GameMetricsRepositoryImpl } from "../src/metrics/game-metrics.repository.impl";

const room = (name: string, my: boolean | undefined) => ({
  name,
  energyAvailable: 300,
  energyCapacityAvailable: 550,
  controller: my === undefined ? undefined : { my, level: 2, progress: 10, progressTotal: 45000 },
});

describe("GameMetricsRepositoryImpl.read", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lit bucket, creeps et seulement les rooms possédées", () => {
    vi.stubGlobal("Game", {
      cpu: { bucket: 9500, limit: 20 },
      creeps: { Bob: {}, Alice: {} },
      rooms: { W1N1: room("W1N1", true), W2N1: room("W2N1", false), W3N1: room("W3N1", undefined) },
    });

    expect(new GameMetricsRepositoryImpl().read()).toEqual({
      bucket: 9500,
      cpuLimit: 20,
      creeps: 2,
      rooms: { W1N1: { rcl: 2, progress: 10, progressTotal: 45000, energy: 300, energyCapacity: 550 } },
    });
  });
});
