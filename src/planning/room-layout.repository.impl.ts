import type { Position } from "../map/position";
import type { RoomLayout } from "./room-layout";
import type { RoomLayoutRepository } from "./room-layout.repository";

const toPosition = (pos: RoomPosition): Position => ({ x: pos.x, y: pos.y, roomName: pos.roomName });

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class RoomLayoutRepositoryImpl implements RoomLayoutRepository {
  find(roomName: string): RoomLayout | undefined {
    const room: Room | undefined = Game.rooms[roomName];
    const controller: StructureController | undefined = room?.controller;
    if (room === undefined || controller === undefined) {
      return undefined;
    }
    const structures: AnyStructure[] = room.find(FIND_STRUCTURES);
    const spawn: AnyStructure | undefined = structures.find(
      (structure) => structure.structureType === STRUCTURE_SPAWN,
    );
    if (spawn === undefined) {
      return undefined;
    }

    const obstacleTypes: readonly string[] = OBSTACLE_OBJECT_TYPES;
    const obstacles: Position[] = [];
    const walkableStructures: Position[] = [];
    let extensions = 0;
    for (const structure of structures) {
      if (obstacleTypes.includes(structure.structureType)) {
        obstacles.push(toPosition(structure.pos));
      } else {
        walkableStructures.push(toPosition(structure.pos));
      }
      if (structure.structureType === STRUCTURE_EXTENSION) {
        extensions++;
      }
    }

    const sources: Source[] = room.find(FIND_SOURCES);
    const terrain: RoomTerrain = Game.map.getRoomTerrain(roomName);
    return {
      spawnPos: toPosition(spawn.pos),
      isWall: (x, y) => terrain.get(x, y) === TERRAIN_MASK_WALL,
      workPositions: [controller.pos, ...sources.map((source) => source.pos)].map(toPosition),
      obstacles,
      walkableStructures,
      extensions,
      maxExtensions: CONTROLLER_STRUCTURES[STRUCTURE_EXTENSION][controller.level] ?? 0,
    };
  }
}
