import type { RoomRepository } from "../room/room.repository";
import type { GameState } from "./game-state";
import type { GameStateRepository } from "./game-state.repository";
import type { RoomState } from "./room-state";
import type { SourceEnergy } from "./source-energy";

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

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class GameStateRepositoryImpl implements GameStateRepository {
  private readonly roomRepository: RoomRepository;

  constructor(roomRepository: RoomRepository) {
    this.roomRepository = roomRepository;
  }

  read(): GameState {
    const rooms: Record<string, RoomState> = {};
    const sources: Record<string, SourceEnergy> = {};
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const room: Room | undefined = Game.rooms[roomName];
      const controller: StructureController | undefined = room?.controller;
      if (room === undefined || controller === undefined) {
        continue;
      }
      const { stored, capacity } = reserve(room);
      const spawns: StructureSpawn[] = room.find(FIND_MY_SPAWNS);
      rooms[roomName] = {
        rcl: controller.level,
        progress: controller.progress,
        progressTotal: controller.progressTotal,
        ticksToDowngrade: controller.ticksToDowngrade,
        energy: room.energyAvailable,
        energyCapacity: room.energyCapacityAvailable,
        storedEnergy: stored,
        storedEnergyCapacity: capacity,
        spawns: spawns.length,
      };
      const roomSources: Source[] = room.find(FIND_SOURCES);
      for (const source of roomSources) {
        sources[source.id] = { energy: source.energy, energyCapacity: source.energyCapacity };
      }
    }
    return {
      bucket: Game.cpu.bucket,
      cpuLimit: Game.cpu.limit,
      creeps: Object.keys(Game.creeps).length,
      rooms,
      sources,
    };
  }
}
