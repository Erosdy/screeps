import { afterEach, describe, expect, it, vi } from "vitest";
import { SpawnRepositoryImpl } from "../src/spawn/spawn.repository.impl";

describe("SpawnRepositoryImpl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste les spawns qui ne fabriquent rien, avec l'énergie de leur room", () => {
    const room = { name: "W1N1", energyAvailable: 250, energyCapacityAvailable: 300 };
    vi.stubGlobal("Game", {
      spawns: {
        Spawn1: { name: "Spawn1", spawning: null, room },
        Spawn2: { name: "Spawn2", spawning: { name: "Bob" }, room },
      },
    });

    expect(new SpawnRepositoryImpl().findFree()).toEqual([
      { spawnName: "Spawn1", roomName: "W1N1", energyAvailable: 250, energyCapacity: 300 },
    ]);
  });

  it("compte tous nos spawns, occupés ou non", () => {
    vi.stubGlobal("Game", { spawns: { Spawn1: {}, Spawn2: {} } });

    expect(new SpawnRepositoryImpl().count()).toBe(2);
  });
});
