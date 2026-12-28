import { describe, expect, it } from "vitest";
import type { HarvestSource } from "../src/room/harvest-source";
import { PopulationService } from "../src/spawn/population.service";
import { at } from "./creep-state.fixture";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";

// ids factices : casts sans risque dans un test
const sources: HarvestSource[] = [
  { id: "a" as Id<Source>, pos: at(10, 10, "W1N1"), slots: 3 },
  { id: "b" as Id<Source>, pos: at(30, 30, "W1N1"), slots: 2 },
  { id: "c" as Id<Source>, pos: at(10, 10, "W2N1"), slots: 1 },
];

const targetByRoom = (creepsPerSlot: number): [string, number][] => {
  const spawnSettingsRepository = new FakeSpawnSettingsRepository({ creepsPerSlot });
  return [...new PopulationService({ findAll: () => sources }, spawnSettingsRepository).targetByRoom()];
};

describe("PopulationService.targetByRoom", () => {
  it("additionne les places des sources de chaque room", () => {
    expect(targetByRoom(1)).toEqual([
      ["W1N1", 5],
      ["W2N1", 1],
    ]);
  });

  it("vise creepsPerSlot creeps par place, arrondi au supérieur", () => {
    expect(targetByRoom(1.5)).toEqual([
      ["W1N1", 8],
      ["W2N1", 2],
    ]);
  });
});
