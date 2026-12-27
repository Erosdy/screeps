import type { RoomPoint, TrialRoom } from "./rooms.ts";

/** Ce qui peut changer d'une room fabriquée à l'autre. Tout le reste est identique. */
export interface Terrain {
  /** Places pour récolter autour de la source. */
  readonly slots: number;
  /** Cases entre le spawn et la source. */
  readonly sourceDistance: number;
  /** Cases entre le spawn et le contrôleur, à l'opposé de la source. */
  readonly controllerDistance: number;
}

/** Une room du mockup entourée de voisines : on remplace son contenu. */
const ROOM_NAME = "W1N1";
const CENTER = 25;
const LAST = 49;
const MIN_DISTANCE = 3;
const MAX_DISTANCE = 22;

/** Les cases autour de la source, de la plus proche du spawn à la plus éloignée. */
const SLOT_OFFSETS: readonly RoomPoint[] = [
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 1, y: -1 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
  { x: -1, y: 0 },
];

const checkTerrain = (terrain: Terrain): void => {
  if (terrain.slots < 1 || terrain.slots > SLOT_OFFSETS.length) {
    throw new Error(
      `Une source a de 1 à ${String(SLOT_OFFSETS.length)} places, pas ${String(terrain.slots)}`,
    );
  }
  for (const distance of [terrain.sourceDistance, terrain.controllerDistance]) {
    if (distance < MIN_DISTANCE || distance > MAX_DISTANCE) {
      throw new Error(
        `Une distance va de ${String(MIN_DISTANCE)} à ${String(MAX_DISTANCE)} cases, pas ${String(distance)}`,
      );
    }
  }
};

/** Tourne une case autour du centre de la room, un quart de tour à la fois. */
const rotate = (point: RoomPoint, quarterTurns: number): RoomPoint => {
  let { x, y } = point;
  for (let turn = 0; turn < quarterTurns; turn++) {
    [x, y] = [2 * CENTER - y, x];
  }
  return { x, y };
};

const borderWalls = (): RoomPoint[] => {
  const walls: RoomPoint[] = [];
  for (let index = 0; index <= LAST; index++) {
    walls.push({ x: index, y: 0 }, { x: index, y: LAST }, { x: 0, y: index }, { x: LAST, y: index });
  }
  return walls;
};

/**
 * Une plaine fermée, le spawn au centre, une source d'un côté et le contrôleur de l'autre. Les
 * places en trop autour de la source sont murées. La room tournée est la même à jouer, mais les
 * creeps y départagent autrement leurs chemins : c'est ce qui donne la mesure du bruit.
 */
export const buildScenarioRoom = (terrain: Terrain, quarterTurns: number): TrialRoom => {
  checkTerrain(terrain);
  const source: RoomPoint = { x: CENTER - terrain.sourceDistance, y: CENTER };
  const controller: RoomPoint = { x: CENTER + terrain.controllerDistance, y: CENTER };
  const closedSlots: RoomPoint[] = SLOT_OFFSETS.slice(terrain.slots).map((offset) => ({
    x: source.x + offset.x,
    y: source.y + offset.y,
  }));
  const innerWalls: RoomPoint[] = [source, controller, ...closedSlots];
  return {
    name: ROOM_NAME,
    spawn: { x: CENTER, y: CENTER },
    layout: {
      source: rotate(source, quarterTurns),
      controller: rotate(controller, quarterTurns),
      walls: [...borderWalls(), ...innerWalls.map((wall) => rotate(wall, quarterTurns))],
    },
  };
};
