import type { Position } from "../map/position";
import { rangeBetween } from "../map/range";
import type { RoomLayout } from "./room-layout";

/** Les cases 0 et 49 sont des sorties de room, et le jeu interdit de construire juste à côté. */
const MIN_BUILDABLE = 2;
const MAX_BUILDABLE = 47;

/** Les 8 voisines d'une case, dans l'ordre du tour : deux voisines qui se suivent se touchent. */
const AROUND: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];

const keyOf = (pos: Position): string => `${String(pos.x)},${String(pos.y)}`;

const neighboursOf = (pos: Position): Position[] =>
  AROUND.map(([dx, dy]) => ({ x: pos.x + dx, y: pos.y + dy, roomName: pos.roomName }));

/**
 * Vrai si les cases libres autour de `pos` se touchent encore entre elles une fois `pos` bouchée.
 * Sinon `pos` est peut-être le seul passage entre deux zones, par exemple dans un couloir.
 */
const keepsPassageOpen = (pos: Position, isWalkable: (pos: Position) => boolean): boolean => {
  const free: Position[] = neighboursOf(pos).filter(isWalkable);
  const [first] = free;
  if (first === undefined) {
    return true;
  }
  const reached = new Set<Position>([first]);
  // Un `Set` parcouru visite aussi les éléments ajoutés pendant le parcours.
  for (const current of reached) {
    for (const other of free) {
      if (rangeBetween(current, other) === 1) {
        reached.add(other);
      }
    }
  }
  return reached.size === free.length;
};

/**
 * Où poser la prochaine extension : la case constructible la plus proche du spawn à pied, ou
 * `undefined` s'il n'y en a pas. On part du spawn et on visite les cases de proche en proche.
 *
 * Une case convient si elle est :
 * - sur le damier du spawn, pour que les creeps passent en diagonale entre les extensions ;
 * - libre, et ni à côté du spawn, ni à côté d'une source ou du contrôleur ;
 * - pas le seul passage entre deux zones.
 */
export const findExtensionPosition = (layout: RoomLayout): Position | undefined => {
  const { spawnPos } = layout;
  const obstacles = new Set<string>(layout.obstacles.map(keyOf));
  const walkableStructures = new Set<string>(layout.walkableStructures.map(keyOf));
  const keptClear: Position[] = [spawnPos, ...layout.workPositions];

  const isWalkable = (pos: Position): boolean => !layout.isWall(pos.x, pos.y) && !obstacles.has(keyOf(pos));
  const isInside = ({ x, y }: Position): boolean =>
    x >= MIN_BUILDABLE && x <= MAX_BUILDABLE && y >= MIN_BUILDABLE && y <= MAX_BUILDABLE;
  const isOnCheckerboard = ({ x, y }: Position): boolean => (x + y) % 2 === (spawnPos.x + spawnPos.y) % 2;
  const isSuitable = (pos: Position): boolean =>
    isOnCheckerboard(pos) &&
    !walkableStructures.has(keyOf(pos)) &&
    keptClear.every((kept) => rangeBetween(kept, pos) > 1) &&
    keepsPassageOpen(pos, isWalkable);

  const visited = new Set<string>([keyOf(spawnPos)]);
  const queue: Position[] = [spawnPos];
  // La file grandit pendant le parcours : on y ajoute les voisines de chaque case visitée.
  for (const current of queue) {
    for (const next of neighboursOf(current)) {
      const key = keyOf(next);
      if (visited.has(key) || !isInside(next) || !isWalkable(next)) {
        continue;
      }
      if (isSuitable(next)) {
        return next;
      }
      visited.add(key);
      queue.push(next);
    }
  }
  return undefined;
};
