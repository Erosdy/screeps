import { describe, expect, it } from "vitest";
import { SpawnNeedSource } from "../src/need/spawn-need.source";
import type { HarvestSource } from "../src/room/harvest-source";
import { PopulationService } from "../src/spawn/population.service";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";

/** Population cible : un creep par place aux sources. */
const populationFor = (harvestSources: HarvestSource[]): PopulationService =>
  new PopulationService(
    { findAll: () => harvestSources },
    new FakeSpawnSettingsRepository({ creepsPerSlot: 1 }),
  );

describe("SpawnNeedSource", () => {
  it("demande les creeps qui manquent, seulement dans les rooms sous leur population cible", () => {
    // ids factices : casts sans risque dans un test
    const populationService = populationFor([
      { id: "a" as Id<Source>, pos: at(10, 10, "W1N1"), slots: 5 },
      { id: "b" as Id<Source>, pos: at(10, 10, "W2N1"), slots: 1 },
    ]);
    const creepRepository = new FakeCreepRepository([
      creepState("Bob", at(5, 5, "W1N1")),
      creepState("Alice", at(5, 5, "W2N1")),
    ]);

    expect(new SpawnNeedSource(populationService, creepRepository).collect()).toMatchObject([
      { type: "spawn", roomName: "W1N1", missing: 4 },
    ]);
  });
});
