import { afterEach, describe, expect, it, vi } from "vitest";
import { GameStateRepositoryImpl } from "../src/metrics/game-state.repository.impl";

const FIND_SOURCES = 105;
const FIND_MY_SPAWNS = 112;

const room = (name: string) => ({
  name,
  energyAvailable: 300,
  energyCapacityAvailable: 550,
  controller: { level: 2, progress: 10, progressTotal: 45000, ticksToDowngrade: 7500 },
  storage: { store: { energy: 1000, getCapacity: () => 1_000_000 } },
  terminal: undefined,
  find: (type: number) => {
    if (type === FIND_MY_SPAWNS) {
      return [{ structureType: "spawn" }];
    }
    if (type === FIND_SOURCES) {
      return [{ id: `source-${name}`, energy: 1200, energyCapacity: 3000 }];
    }
    return [
      { structureType: "container", store: { energy: 200, getCapacity: () => 2000 } },
      { structureType: "extension", store: { energy: 50, getCapacity: () => 50 } },
    ];
  },
});

describe("GameStateRepositoryImpl.read", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lit le CPU, les creeps, et l'état et les sources des seules rooms possédées", () => {
    vi.stubGlobal("FIND_STRUCTURES", 107);
    vi.stubGlobal("FIND_SOURCES", FIND_SOURCES);
    vi.stubGlobal("FIND_MY_SPAWNS", FIND_MY_SPAWNS);
    vi.stubGlobal("STRUCTURE_CONTAINER", "container");
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal("Game", {
      cpu: { bucket: 9500, limit: 20 },
      creeps: { Bob: {}, Alice: {} },
      rooms: { W1N1: room("W1N1"), W2N1: room("W2N1") },
    });

    expect(new GameStateRepositoryImpl({ findOwnedNames: () => ["W1N1"] }).read()).toEqual({
      bucket: 9500,
      cpuLimit: 20,
      creeps: 2,
      rooms: {
        W1N1: {
          rcl: 2,
          progress: 10,
          progressTotal: 45000,
          ticksToDowngrade: 7500,
          energy: 300,
          energyCapacity: 550,
          storedEnergy: 1200,
          storedEnergyCapacity: 1_002_000,
          spawns: 1,
        },
      },
      sources: { "source-W1N1": { energy: 1200, energyCapacity: 3000 } },
    });
  });
});
