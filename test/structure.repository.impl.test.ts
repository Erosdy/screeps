import { afterEach, describe, expect, it, vi } from "vitest";
import { StructureRepositoryImpl } from "../src/room/structure.repository.impl";

describe("StructureRepositoryImpl.findOwned", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste nos structures de la room, et rien sans vision", () => {
    vi.stubGlobal("FIND_MY_STRUCTURES", 108);
    vi.stubGlobal("Game", {
      rooms: {
        W1N1: {
          find: (type: number) => (type === 108 ? [{ id: "s1", structureType: "spawn", hits: 5000 }] : []),
        },
      },
    });
    const structureRepository = new StructureRepositoryImpl();

    expect(structureRepository.findOwned("W1N1")).toEqual([{ id: "s1", structureType: "spawn" }]);
    expect(structureRepository.findOwned("W9N9")).toEqual([]);
  });
});
