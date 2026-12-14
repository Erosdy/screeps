import type { EnergyStructure } from "./energy-structure";
import type { EnergyStructureRepository } from "./energy-structure.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class EnergyStructureRepositoryImpl implements EnergyStructureRepository {
  findAll(): EnergyStructure[] {
    const structures: EnergyStructure[] = [];
    const rooms: Room[] = Object.values(Game.rooms);
    for (const room of rooms) {
      if (room.controller?.my !== true) {
        continue;
      }
      const owned: AnyOwnedStructure[] = room.find(FIND_MY_STRUCTURES);
      for (const structure of owned) {
        if (structure.structureType === STRUCTURE_SPAWN || structure.structureType === STRUCTURE_EXTENSION) {
          structures.push({
            id: structure.id,
            roomName: room.name,
            missing: structure.store.getFreeCapacity(RESOURCE_ENERGY),
          });
        }
      }
    }
    return structures;
  }
}
