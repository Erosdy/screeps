import { describe, expect, it } from "vitest";
import { SpawnNeedSource } from "../src/need/spawn-need.source";
import type { HarvestSource } from "../src/room/harvest-source";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";

// ids factices : casts sans risque dans un test
const sources: HarvestSource[] = [
  { id: "a" as Id<Source>, pos: at(10, 10, "W1N1"), slots: 3 },
  { id: "b" as Id<Source>, pos: at(30, 30, "W1N1"), slots: 2 },
  { id: "c" as Id<Source>, pos: at(10, 10, "W2N1"), slots: 1 },
];

describe("SpawnNeedSource", () => {
  it("demande les creeps qui manquent pour avoir un creep par place aux sources", () => {
    const creeps = new FakeCreepRepository([
      creepState("Bob", at(5, 5, "W1N1")),
      creepState("Alice", at(5, 5, "W2N1")),
    ]);

    expect(
      new SpawnNeedSource({ findAll: () => sources }, creeps, new FakeSpawnSettingsRepository()).collect(),
    ).toMatchObject([{ type: "spawn", roomName: "W1N1", missing: 4 }]);
  });

  it("ne demande rien quand la population est atteinte", () => {
    const oneSlot: HarvestSource[] = [{ id: "c" as Id<Source>, pos: at(10, 10, "W2N1"), slots: 1 }];
    const creeps = new FakeCreepRepository([creepState("Bob", at(5, 5, "W2N1"))]);

    expect(
      new SpawnNeedSource({ findAll: () => oneSlot }, creeps, new FakeSpawnSettingsRepository()).collect(),
    ).toEqual([]);
  });

  it("vise creepsPerSlot creeps par place, arrondi au supérieur", () => {
    const creeps = new FakeCreepRepository();
    // id factice : cast sans risque dans un test
    const sources: HarvestSource[] = [{ id: "a" as Id<Source>, pos: at(10, 10, "W1N1"), slots: 3 }];

    expect(
      new SpawnNeedSource(
        { findAll: () => sources },
        creeps,
        new FakeSpawnSettingsRepository({ creepsPerSlot: 1.5 }),
      ).collect(),
    ).toMatchObject([{ type: "spawn", roomName: "W1N1", missing: 5 }]);
  });
});
