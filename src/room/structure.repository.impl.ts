import type { OwnedStructure } from "./owned-structure";
import type { StructureRepository } from "./structure.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class StructureRepositoryImpl implements StructureRepository {
  findOwned(roomName: string): OwnedStructure[] {
    const room: Room | undefined = Game.rooms[roomName];
    if (room === undefined) {
      return [];
    }
    const structures: AnyOwnedStructure[] = room.find(FIND_MY_STRUCTURES);
    return structures.map((structure) => ({ id: structure.id, structureType: structure.structureType }));
  }
}
