import type { EnergyStructure } from "./energy-structure";
import type { EnergyStructureRepository } from "./energy-structure.repository";
import type { RoomRepository } from "./room.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class EnergyStructureRepositoryImpl implements EnergyStructureRepository {
  private readonly roomRepository: RoomRepository;

  constructor(roomRepository: RoomRepository) {
    this.roomRepository = roomRepository;
  }

  findAll(): EnergyStructure[] {
    const structures: EnergyStructure[] = [];
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const room: Room | undefined = Game.rooms[roomName];
      if (room === undefined) {
        continue;
      }
      const owned: AnyOwnedStructure[] = room.find(FIND_MY_STRUCTURES);
      for (const structure of owned) {
        if (structure.structureType === STRUCTURE_SPAWN || structure.structureType === STRUCTURE_EXTENSION) {
          structures.push({
            id: structure.id,
            roomName,
            missing: structure.store.getFreeCapacity(RESOURCE_ENERGY),
          });
        }
      }
    }
    return structures;
  }
}
