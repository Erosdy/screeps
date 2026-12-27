import { describe, expect, it } from "vitest";
import type { RoomPoint, TrialRoom } from "../src/rooms.ts";
import type { Terrain } from "../src/scenario-room.ts";
import { buildScenarioRoom } from "../src/scenario-room.ts";

const TERRAIN: Terrain = { slots: 3, sourceDistance: 10, controllerDistance: 15, swampWidth: 2 };

const rangeBetween = (a: RoomPoint, b: RoomPoint): number =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

const countOpenSlots = (room: TrialRoom): number => {
  const walls = room.layout?.walls ?? [];
  const source = room.layout?.source ?? { x: 0, y: 0 };
  const closed = new Set(
    walls
      .filter((wall) => rangeBetween(wall, source) === 1)
      .map((wall) => `${String(wall.x)}:${String(wall.y)}`),
  );
  return 8 - closed.size;
};

describe("buildScenarioRoom", () => {
  it.each([0, 1, 2, 3])("garde les places et les distances après %i quarts de tour", (quarterTurns) => {
    const room = buildScenarioRoom(TERRAIN, quarterTurns);
    expect(countOpenSlots(room)).toBe(3);
    expect(room.layout && rangeBetween(room.spawn, room.layout.source)).toBe(10);
    expect(room.layout && rangeBetween(room.spawn, room.layout.controller)).toBe(15);
  });

  it("donne une room différente à chaque quart de tour", () => {
    const sources = [0, 1, 2, 3].map(
      (quarterTurns) => buildScenarioRoom(TERRAIN, quarterTurns).layout?.source,
    );
    expect(sources).toEqual([
      { x: 15, y: 25 },
      { x: 25, y: 15 },
      { x: 35, y: 25 },
      { x: 25, y: 35 },
    ]);
  });

  it("met le marais entre le spawn et la source, à chaque quart de tour", () => {
    for (const quarterTurns of [0, 1, 2, 3]) {
      const { spawn, layout } = buildScenarioRoom(TERRAIN, quarterTurns);
      const swamps = new Set((layout?.swamps ?? []).map((swamp) => `${String(swamp.x)}:${String(swamp.y)}`));
      const source = layout?.source ?? spawn;
      const stepX = Math.sign(source.x - spawn.x);
      const stepY = Math.sign(source.y - spawn.y);
      const isSwamp = [0, 1, 2, 3].map((step) =>
        swamps.has(`${String(spawn.x + step * stepX)}:${String(spawn.y + step * stepY)}`),
      );
      expect(isSwamp).toEqual([false, true, true, false]);
    }
  });

  it("refuse un terrain impossible", () => {
    expect(() => buildScenarioRoom({ ...TERRAIN, slots: 9 }, 0)).toThrow("places");
    expect(() => buildScenarioRoom({ ...TERRAIN, sourceDistance: 30 }, 0)).toThrow("distance");
    expect(() => buildScenarioRoom({ ...TERRAIN, swampWidth: 9 }, 0)).toThrow("marais");
  });
});
