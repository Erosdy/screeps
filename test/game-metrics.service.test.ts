import { describe, expect, it } from "vitest";
import { GameMetricsService } from "../src/metrics/game-metrics.service";
import type { GameState } from "../src/metrics/game-state";
import type { RoomState } from "../src/metrics/room-state";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import { PopulationService } from "../src/spawn/population.service";
import { noHostileParts } from "../src/threat/no-hostile-parts";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";
import { FakeThreatRepository } from "./fake-threat.repository";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

const roomState: RoomState = {
  rcl: 2,
  progress: 10,
  progressTotal: 45000,
  ticksToDowngrade: 7500,
  energy: 300,
  energyCapacity: 550,
  storedEnergy: 1200,
  storedEnergyCapacity: 1_002_000,
  spawns: 1,
};
const gameState: GameState = {
  bucket: 9500,
  cpuLimit: 20,
  creeps: 4,
  rooms: { W1N1: roomState },
  sources: { a: { energy: 1200, energyCapacity: 3000 } },
};
// ids factices : casts sans risque dans un test
const harvestSources: HarvestSource[] = [
  { id: "a" as Id<Source>, pos: at(10, 10), slots: 3 },
  { id: "gone" as Id<Source>, pos: at(30, 30), slots: 2 },
];

describe("GameMetricsService.read", () => {
  it("complète l'état du jeu par les trajets, la population cible, les menaces et les réservations", () => {
    const sourceRepository = { findAll: () => harvestSources };
    const creepRepository = new FakeCreepRepository([
      creepState("Bob", at(5, 5), { sourceId: "a" }),
      creepState("Alice", at(5, 5), { working: true, ticketId: "fill:ext:0" }),
      creepState("Carol", at(5, 5), { working: true }),
    ]);
    const threatRepository = new FakeThreatRepository();
    threatRepository.threats.set("W1N1", {
      hostiles: 1,
      owners: ["Invader"],
      parts: { ...noHostileParts(), attack: 2 },
    });

    const gameMetricsService = new GameMetricsService(
      { read: () => gameState },
      sourceRepository,
      creepRepository,
      threatRepository,
      new FakeTicketSettingsRepository({ downgradeThreshold: 6000 }),
      new PopulationService(sourceRepository, new FakeSpawnSettingsRepository({ creepsPerSlot: 1 })),
      new SourceService(sourceRepository, creepRepository, new FakeLogger()),
    );

    expect(gameMetricsService.read()).toEqual({
      bucket: 9500,
      cpuLimit: 20,
      creeps: 4,
      rooms: {
        W1N1: {
          ...roomState,
          downgradeThreshold: 6000,
          creepsHarvesting: 1,
          creepsDelivering: 1,
          creepsWaiting: 1,
          creepsTarget: 5,
          hostiles: 1,
          hostileParts: { attack: 2, ranged_attack: 0, heal: 0, work: 0, claim: 0 },
          sources: { a: { energy: 1200, energyCapacity: 3000, slots: 3, reserved: 1 } },
        },
      },
    });
  });
});
