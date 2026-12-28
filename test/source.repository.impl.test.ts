import { afterEach, describe, expect, it, vi } from "vitest";
import { SourceRepositoryImpl } from "../src/room/source.repository.impl";

const WALL = 1;

describe("SourceRepositoryImpl.findAll", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("compte les cases praticables autour de chaque source des rooms possédées", () => {
    // Murs sur toute la ligne au-dessus de la source (y = 9) : 3 cases perdues sur 8.
    const terrain = { get: (_x: number, y: number) => (y === 9 ? WALL : 0) };
    const room = (name: string, my: boolean) => ({
      name,
      controller: { my },
      find: () => [{ id: "src1", pos: { x: 10, y: 10 } }],
    });
    vi.stubGlobal("FIND_SOURCES", 105);
    vi.stubGlobal("TERRAIN_MASK_WALL", WALL);
    vi.stubGlobal("Game", {
      rooms: { W1N1: room("W1N1", true), W2N1: room("W2N1", false) },
      map: { getRoomTerrain: () => terrain },
    });

    expect(new SourceRepositoryImpl({ findOwnedNames: () => ["W1N1"] }).findAll()).toEqual([
      { id: "src1", pos: { x: 10, y: 10, roomName: "W1N1" }, slots: 5 },
    ]);
  });

  it("exclut les bords de map, qui sont des sorties de room", () => {
    const terrain = { get: () => 0 };
    vi.stubGlobal("FIND_SOURCES", 105);
    vi.stubGlobal("TERRAIN_MASK_WALL", WALL);
    vi.stubGlobal("Game", {
      rooms: {
        W1N1: { name: "W1N1", controller: { my: true }, find: () => [{ id: "src1", pos: { x: 1, y: 1 } }] },
      },
      map: { getRoomTerrain: () => terrain },
    });

    // En (1, 1) : seules (1..2, 1..2) moins la source elle-même sont dans la zone praticable.
    expect(new SourceRepositoryImpl({ findOwnedNames: () => ["W1N1"] }).findAll()[0]?.slots).toBe(3);
  });
});
