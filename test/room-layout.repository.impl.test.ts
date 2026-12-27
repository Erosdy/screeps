import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RoomLayoutRepositoryImpl } from "../src/planning/room-layout.repository.impl";

const WALL = 1;
const at = (x: number, y: number) => ({ x, y, roomName: "W1N1" });

const stubRoom = (structures: { structureType: string; pos: ReturnType<typeof at> }[]): void => {
  const found: Record<number, unknown[]> = { 107: structures, 105: [{ pos: at(30, 30) }] };
  vi.stubGlobal("Game", {
    rooms: {
      W1N1: {
        controller: { level: 2, pos: at(40, 40) },
        find: (type: number) => found[type],
      },
    },
    map: { getRoomTerrain: () => ({ get: (x: number) => (x === 5 ? WALL : 0) }) },
  });
};

describe("RoomLayoutRepositoryImpl.find", () => {
  beforeEach(() => {
    vi.stubGlobal("FIND_STRUCTURES", 107);
    vi.stubGlobal("FIND_SOURCES", 105);
    vi.stubGlobal("TERRAIN_MASK_WALL", WALL);
    vi.stubGlobal("STRUCTURE_SPAWN", "spawn");
    vi.stubGlobal("STRUCTURE_EXTENSION", "extension");
    vi.stubGlobal("OBSTACLE_OBJECT_TYPES", ["spawn", "extension"]);
    vi.stubGlobal("CONTROLLER_STRUCTURES", { extension: { 1: 0, 2: 5 } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sépare ce qui bloque les creeps de ce qui se traverse, et compte les extensions", () => {
    stubRoom([
      { structureType: "road", pos: at(21, 20) },
      { structureType: "spawn", pos: at(20, 20) },
      { structureType: "extension", pos: at(22, 20) },
    ]);

    const layout = new RoomLayoutRepositoryImpl().find("W1N1");

    expect(layout).toMatchObject({
      spawnPos: at(20, 20),
      workPositions: [at(40, 40), at(30, 30)],
      obstacles: [at(20, 20), at(22, 20)],
      walkableStructures: [at(21, 20)],
      extensions: 1,
      maxExtensions: 5,
    });
    expect(layout?.isWall(5, 20)).toBe(true);
    expect(layout?.isWall(6, 20)).toBe(false);
  });

  it("renvoie `undefined` sans spawn ou sans vision", () => {
    stubRoom([]);

    expect(new RoomLayoutRepositoryImpl().find("W1N1")).toBeUndefined();
    expect(new RoomLayoutRepositoryImpl().find("W9N9")).toBeUndefined();
  });
});
