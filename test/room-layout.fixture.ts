import type { Position } from "../src/map/position";
import type { RoomLayout } from "../src/planning/room-layout";

/**
 * Un plan dessiné : `S` le spawn, `o` une source ou un contrôleur, `E` une extension, `r` une route,
 * `#` un mur, `.` de la plaine. Tout ce qui est hors du dessin est un mur. Le coin en haut à gauche
 * est en (10, 10), loin des bords de la room.
 */
export const DRAWING_ORIGIN = 10;

export const drawLayout = (drawing: readonly string[], maxExtensions = 5): RoomLayout => {
  const symbolAt = (x: number, y: number): string => drawing[y - DRAWING_ORIGIN]?.[x - DRAWING_ORIGIN] ?? "#";
  const findAll = (symbol: string): Position[] => {
    const positions: Position[] = [];
    drawing.forEach((line, dy) => {
      Array.from(line).forEach((found, dx) => {
        if (found === symbol) {
          positions.push({ x: DRAWING_ORIGIN + dx, y: DRAWING_ORIGIN + dy, roomName: "W1N1" });
        }
      });
    });
    return positions;
  };

  const [spawnPos] = findAll("S");
  if (spawnPos === undefined) {
    throw new Error("Le dessin n'a pas de spawn");
  }
  const extensions: Position[] = findAll("E");
  return {
    spawnPos,
    isWall: (x, y) => ["#", "o"].includes(symbolAt(x, y)),
    workPositions: findAll("o"),
    obstacles: [spawnPos, ...extensions],
    walkableStructures: findAll("r"),
    extensions: extensions.length,
    maxExtensions,
  };
};
