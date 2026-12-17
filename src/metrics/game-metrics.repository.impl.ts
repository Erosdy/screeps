import type { GameMetrics } from "./game-metrics";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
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

interface TripCounts {
  harvesting: number;
  delivering: number;
  waiting: number;
}

/** Creeps sortis du spawn, par room et par moitié de trajet (ADR 0006). */
const countCreepsByTrip = (): Map<string, TripCounts> => {
  const counts = new Map<string, TripCounts>();
  const creeps: Creep[] = Object.values(Game.creeps);
  for (const creep of creeps) {
    if (creep.spawning) {
      continue;
    }
    const roomCounts: TripCounts = counts.get(creep.room.name) ?? {
      harvesting: 0,
      delivering: 0,
      waiting: 0,
    };
    counts.set(creep.room.name, roomCounts);
    if (creep.memory.working !== true) {
      roomCounts.harvesting++;
    } else if (creep.memory.ticketId === undefined) {
      roomCounts.waiting++;
    } else {
      roomCounts.delivering++;
    }
  }
  return counts;
};

export class GameMetricsRepositoryImpl implements GameMetricsRepository {
  private readonly sources: SourceRepository;

  constructor(sources: SourceRepository) {
    this.sources = sources;
  }

  read(): GameMetrics {
    const targetByRoom: Map<string, number> = this.countTargetByRoom();
    const rooms: Record<string, RoomMetrics> = {};
    const tripCounts: Map<string, TripCounts> = countCreepsByTrip();
    const visibleRooms: Room[] = Object.values(Game.rooms);
    for (const room of visibleRooms) {
      const controller: StructureController | undefined = room.controller;
      if (controller?.my === true) {
        const { stored, capacity } = reserve(room);
        const trips: TripCounts | undefined = tripCounts.get(room.name);
        rooms[room.name] = {
          rcl: controller.level,
          progress: controller.progress,
          progressTotal: controller.progressTotal,
          energy: room.energyAvailable,
          energyCapacity: room.energyCapacityAvailable,
          storedEnergy: stored,
          storedEnergyCapacity: capacity,
          creepsHarvesting: trips?.harvesting ?? 0,
          creepsDelivering: trips?.delivering ?? 0,
          creepsWaiting: trips?.waiting ?? 0,
          creepsTarget: targetByRoom.get(room.name) ?? 0,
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

  /** Même règle que `SpawnNeedSource` : une place pour récolter = un creep. */
  private countTargetByRoom(): Map<string, number> {
    const targetByRoom = new Map<string, number>();
    const harvestSources: HarvestSource[] = this.sources.findAll();
    for (const source of harvestSources) {
      const roomName = source.pos.roomName;
      targetByRoom.set(roomName, (targetByRoom.get(roomName) ?? 0) + source.slots);
    }
    return targetByRoom;
  }
}
