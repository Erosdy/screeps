import { afterEach, describe, expect, it, vi } from "vitest";
import { GameMetricsRepositoryImpl } from "../src/metrics/game-metrics.repository.impl";
import { noHostileParts } from "../src/threat/no-hostile-parts";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

const FIND_MY_SPAWNS = 112;

const room = (name: string, my: boolean | undefined) => ({
  name,
  energyAvailable: 300,
  energyCapacityAvailable: 550,
  controller:
    my === undefined
      ? undefined
      : { my, level: 2, progress: 10, progressTotal: 45000, ticksToDowngrade: 7500 },
  storage: { store: { energy: 1000, getCapacity: () => 1_000_000 } },
  terminal: undefined,
  find: (type: number) =>
    type === FIND_MY_SPAWNS
      ? [{ structureType: "spawn" }]
      : [
          { structureType: "container", store: { energy: 200, getCapacity: () => 2000 } },
          { structureType: "extension", store: { energy: 50, getCapacity: () => 50 } },
        ],
});

describe("GameMetricsRepositoryImpl.read", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lit bucket, creeps par trajet et seulement les rooms possédées", () => {
    vi.stubGlobal("FIND_STRUCTURES", 107);
    vi.stubGlobal("FIND_MY_SPAWNS", FIND_MY_SPAWNS);
    vi.stubGlobal("STRUCTURE_CONTAINER", "container");
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal("Game", {
      cpu: { bucket: 9500, limit: 20 },
      creeps: {
        Bob: { spawning: false, room: { name: "W1N1" }, memory: { sourceId: "a" } },
        Alice: { spawning: false, room: { name: "W1N1" }, memory: { working: true, ticketId: "fill:ext:0" } },
        Carol: { spawning: false, room: { name: "W1N1" }, memory: { working: true } },
        Dave: { spawning: true, room: { name: "W1N1" }, memory: {} },
      },
      getObjectById: (id: string) => ({ a: { energy: 1200, energyCapacity: 3000 } })[id] ?? null,
      rooms: { W1N1: room("W1N1", true), W2N1: room("W2N1", false), W3N1: room("W3N1", undefined) },
    });

    expect(
      new GameMetricsRepositoryImpl(
        { findOwnedNames: () => ["W1N1"] },
        {
          findAll: () => [
            // ids factices : casts sans risque dans un test
            { id: "a" as Id<Source>, pos: { x: 10, y: 10, roomName: "W1N1" }, slots: 3 },
            { id: "b" as Id<Source>, pos: { x: 30, y: 30, roomName: "W1N1" }, slots: 2 },
          ],
        },
        {
          findThreat: () => ({ hostiles: 1, owners: ["Invader"], parts: { ...noHostileParts(), attack: 2 } }),
          findDestroyedIds: () => [],
        },
        new FakeSpawnSettingsRepository(),
        new FakeTicketSettingsRepository(),
      ).read(),
    ).toEqual({
      bucket: 9500,
      cpuLimit: 20,
      creeps: 4,
      rooms: {
        W1N1: {
          rcl: 2,
          progress: 10,
          progressTotal: 45000,
          ticksToDowngrade: 7500,
          downgradeThreshold: 6000,
          energy: 300,
          energyCapacity: 550,
          storedEnergy: 1200,
          storedEnergyCapacity: 1_002_000,
          creepsHarvesting: 1,
          creepsDelivering: 1,
          creepsWaiting: 1,
          creepsTarget: 5,
          spawns: 1,
          hostiles: 1,
          hostileParts: { attack: 2, ranged_attack: 0, heal: 0, work: 0, claim: 0 },
          sources: { a: { energy: 1200, energyCapacity: 3000, slots: 3, reserved: 1 } },
        },
      },
    });
  });
});
