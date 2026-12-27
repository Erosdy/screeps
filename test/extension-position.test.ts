import { describe, expect, it } from "vitest";
import type { Position } from "../src/map/position";
import { rangeBetween } from "../src/map/range";
import { findExtensionPosition } from "../src/planning/extension-position";
import { DRAWING_ORIGIN, drawLayout } from "./room-layout.fixture";

/** La case du dessin (colonne, ligne) où la fonction pose l'extension. */
const placedAt = (drawing: readonly string[]): [number, number] | undefined => {
  const pos: Position | undefined = findExtensionPosition(drawLayout(drawing));
  return pos === undefined ? undefined : [pos.x - DRAWING_ORIGIN, pos.y - DRAWING_ORIGIN];
};

/** Pose des extensions l'une après l'autre et renvoie le dessin obtenu. */
const placeMany = (drawing: readonly string[], count: number): string[] => {
  const lines: string[][] = drawing.map((line) => Array.from(line));
  for (let index = 0; index < count; index++) {
    const placed = placedAt(lines.map((line) => line.join("")));
    const line: string[] | undefined = placed === undefined ? undefined : lines[placed[1]];
    if (placed === undefined || line === undefined) {
      break;
    }
    line[placed[0]] = "E";
  }
  return lines.map((line) => line.join(""));
};

const openRoom: readonly string[] = [
  ".........",
  ".........",
  ".........",
  ".........",
  "....S....",
  ".........",
  ".........",
  ".........",
  ".........",
];

describe("findExtensionPosition", () => {
  it("choisit une case à 2 cases du spawn quand la place est libre", () => {
    const layout = drawLayout(openRoom);

    const pos: Position | undefined = findExtensionPosition(layout);

    expect(pos && rangeBetween(layout.spawnPos, pos)).toBe(2);
  });

  it("pose les 5 extensions du RCL 2 en damier, au plus près du spawn", () => {
    const layout = drawLayout(placeMany(openRoom, 5));

    const extensions: Position[] = layout.obstacles.slice(1);
    expect(extensions).toHaveLength(5);
    for (const { x, y } of extensions) {
      expect((x + y) % 2).toBe((layout.spawnPos.x + layout.spawnPos.y) % 2);
    }
    expect(extensions.map((pos) => rangeBetween(layout.spawnPos, pos))).toEqual([2, 2, 2, 2, 2]);
  });

  it("laisse libres les cases à côté d'une source ou du contrôleur", () => {
    expect(placedAt(["S....", "..o..", "....."])).toEqual([0, 2]);
  });

  it("ne pose rien sur une route", () => {
    expect(placedAt(["S.r....", ".......", "......."])).not.toEqual([2, 0]);
  });

  it("mesure la distance à pied, pas à vol d'oiseau", () => {
    // La case (0, 2) est à 2 cases du spawn, mais derrière le mur : le détour en fait 8.
    expect(placedAt(["S......", "#####..", "......."])).not.toEqual([0, 2]);
  });

  it("ne bouche pas un couloir", () => {
    expect(placedAt(["S........"])).toEqual([8, 0]);
  });

  it("ne construit pas dans une zone inaccessible", () => {
    expect(placedAt(["S.#....", "..#....", "..#...."])).toEqual([0, 2]);
    expect(placedAt(["S.#....", "..#...."])).toBeUndefined();
  });

  it("ne construit pas contre les sorties de la room", () => {
    const layout = { ...drawLayout(openRoom), isWall: () => false };
    const spawnPos: Position = { x: 2, y: 2, roomName: "W1N1" };

    const pos: Position | undefined = findExtensionPosition({ ...layout, spawnPos, obstacles: [spawnPos] });

    expect(pos).toEqual({ x: 4, y: 2, roomName: "W1N1" });
  });
});
