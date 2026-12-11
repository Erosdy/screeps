import type { GameMetrics } from "./game-metrics";
import type { GameMetricsRepository } from "./game-metrics.repository";
import type { RoomMetrics } from "./room-metrics";

const storedEnergy = (room: Room): number => {
  let total = (room.storage?.store.energy ?? 0) + (room.terminal?.store.energy ?? 0);
  for (const structure of room.find(FIND_STRUCTURES)) {
    if (structure.structureType === STRUCTURE_CONTAINER) {
      total += structure.store.energy;
    }
  }
  return total;
};

export class GameMetricsRepositoryImpl implements GameMetricsRepository {
  read(): GameMetrics {
    const rooms: Record<string, RoomMetrics> = {};
    for (const room of Object.values(Game.rooms)) {
      const controller = room.controller;
      if (controller?.my === true) {
        rooms[room.name] = {
          rcl: controller.level,
          progress: controller.progress,
          progressTotal: controller.progressTotal,
          energy: room.energyAvailable,
          energyCapacity: room.energyCapacityAvailable,
          storedEnergy: storedEnergy(room),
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
