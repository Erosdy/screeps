import type { GameMetrics } from "./game-metrics";
import type { GameMetricsRepository } from "./game-metrics.repository";
import type { RoomMetrics } from "./room-metrics";

type EnergyStore = StructureStorage | StructureTerminal | StructureContainer;

/** Énergie en réserve et place disponible pour elle (partagée avec les autres ressources). */
const reserve = (room: Room): { stored: number; capacity: number } => {
  const stores: EnergyStore[] = [];
  if (room.storage !== undefined) {
    stores.push(room.storage);
  }
  if (room.terminal !== undefined) {
    stores.push(room.terminal);
  }
  const structures: AnyStructure[] = room.find(FIND_STRUCTURES);
  for (const structure of structures) {
    if (structure.structureType === STRUCTURE_CONTAINER) {
      stores.push(structure);
    }
  }
  let stored = 0;
  let capacity = 0;
  for (const store of stores) {
    stored += store.store.energy;
    capacity += store.store.getCapacity(RESOURCE_ENERGY);
  }
  return { stored, capacity };
};

export class GameMetricsRepositoryImpl implements GameMetricsRepository {
  read(): GameMetrics {
    const rooms: Record<string, RoomMetrics> = {};
    const visibleRooms: Room[] = Object.values(Game.rooms);
    for (const room of visibleRooms) {
      const controller: StructureController | undefined = room.controller;
      if (controller?.my === true) {
        const { stored, capacity } = reserve(room);
        rooms[room.name] = {
          rcl: controller.level,
          progress: controller.progress,
          progressTotal: controller.progressTotal,
          energy: room.energyAvailable,
          energyCapacity: room.energyCapacityAvailable,
          storedEnergy: stored,
          storedEnergyCapacity: capacity,
        };
      }
    }
    return {
      bucket: Game.cpu.bucket,
      cpuLimit: Game.cpu.limit,
      creeps: Object.keys(Game.creeps).length,
      rooms,
    };
  }
}
