import type { Position } from "./position";

/** Distance retenue entre deux rooms différentes : plus loin que tout ce qui est dans la room. */
const OTHER_ROOM_RANGE = 50;

/** Distance à vol d'oiseau, comme `getRangeTo`, sans pathfinding. */
export const rangeBetween = (a: Position, b: Position): number => {
  if (a.roomName !== b.roomName) {
    return OTHER_ROOM_RANGE;
  }
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
};

/** L'élément le plus proche de `from`, ou `undefined` si la liste est vide. */
export const findClosest = <T extends { readonly pos: Position }>(
  from: Position,
  items: readonly T[],
): T | undefined => {
  let closest: T | undefined;
  let closestRange = Infinity;
  for (const item of items) {
    const range: number = rangeBetween(from, item.pos);
    if (range < closestRange) {
      closest = item;
      closestRange = range;
    }
  }
  return closest;
};
