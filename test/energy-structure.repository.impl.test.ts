import { afterEach, describe, expect, it, vi } from "vitest";
import { EnergyStructureRepositoryImpl } from "../src/room/energy-structure.repository.impl";

const structure = (id: string, structureType: string, free: number) => ({
  id,
  structureType,
  store: { getFreeCapacity: () => free },
});

const room = (name: string, my: boolean) => ({
  name,
  controller: { my },
  find: () => [
    structure("spawn1", "spawn", 0),
    structure("ext1", "extension", 50),
    structure("tower1", "tower", 500),
  ],
});

describe("EnergyStructureRepositoryImpl.findAll", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste spawns et extensions des rooms possédées, avec leur place libre", () => {
    vi.stubGlobal("FIND_MY_STRUCTURES", 108);
    vi.stubGlobal("STRUCTURE_SPAWN", "spawn");
    vi.stubGlobal("STRUCTURE_EXTENSION", "extension");
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal("Game", { rooms: { W1N1: room("W1N1", true), W2N1: room("W2N1", false) } });

    expect(new EnergyStructureRepositoryImpl({ findOwnedNames: () => ["W1N1"] }).findAll()).toEqual([
      { id: "spawn1", roomName: "W1N1", missing: 0 },
      { id: "ext1", roomName: "W1N1", missing: 50 },
    ]);
  });
});
