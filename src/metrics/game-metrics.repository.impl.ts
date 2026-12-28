import type { GameMetrics } from "./game-metrics";
import type { HarvestSource } from "../room/harvest-source";
import type { RoomRepository } from "../room/room.repository";
import type { SourceRepository } from "../room/source.repository";
import { populationTarget } from "../spawn/population-target";
import type { SpawnSettings } from "../spawn/spawn-settings";
import type { SpawnSettingsRepository } from "../spawn/spawn-settings.repository";
import { noHostileParts } from "../threat/no-hostile-parts";
import type { RoomThreat } from "../threat/room-threat";
import type { ThreatRepository } from "../threat/threat.repository";
import type { TicketSettings } from "../ticket/ticket-settings";
import type { TicketSettingsRepository } from "../ticket/ticket-settings.repository";
import type { GameMetricsRepository } from "./game-metrics.repository";
import type { RoomMetrics } from "./room-metrics";
import type { SourceMetrics } from "./source-metrics";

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

/** Même règle que `SpawnNeedSource` : `populationTarget` des places pour récolter. */
const countTargetByRoom = (
  harvestSources: readonly HarvestSource[],
  spawnSettings: SpawnSettings,
): Map<string, number> => {
  const slotsByRoom = new Map<string, number>();
  for (const source of harvestSources) {
    const roomName = source.pos.roomName;
    slotsByRoom.set(roomName, (slotsByRoom.get(roomName) ?? 0) + source.slots);
  }
  const targetByRoom = new Map<string, number>();
  for (const [roomName, harvestSlots] of slotsByRoom) {
    targetByRoom.set(roomName, populationTarget(harvestSlots, spawnSettings));
  }
  return targetByRoom;
};

/** Énergie, places et réservations de chaque source, par room puis par id. */
const readSources = (
  harvestSources: readonly HarvestSource[],
): Map<string, Record<string, SourceMetrics>> => {
  const reservedBySource = new Map<string, number>();
  const creeps: Creep[] = Object.values(Game.creeps);
  for (const creep of creeps) {
    const sourceId: string | undefined = creep.memory.sourceId;
    if (sourceId !== undefined) {
      reservedBySource.set(sourceId, (reservedBySource.get(sourceId) ?? 0) + 1);
    }
  }

  const sourcesByRoom = new Map<string, Record<string, SourceMetrics>>();
  for (const harvestSource of harvestSources) {
    const source: Source | null = Game.getObjectById(harvestSource.id);
    if (source === null) {
      continue;
    }
    const roomSources: Record<string, SourceMetrics> = sourcesByRoom.get(harvestSource.pos.roomName) ?? {};
    roomSources[harvestSource.id] = {
      energy: source.energy,
      energyCapacity: source.energyCapacity,
      slots: harvestSource.slots,
      reserved: reservedBySource.get(harvestSource.id) ?? 0,
    };
    sourcesByRoom.set(harvestSource.pos.roomName, roomSources);
  }
  return sourcesByRoom;
};

export class GameMetricsRepositoryImpl implements GameMetricsRepository {
  private readonly roomRepository: RoomRepository;
  private readonly sourceRepository: SourceRepository;
  private readonly threatRepository: ThreatRepository;
  private readonly spawnSettingsRepository: SpawnSettingsRepository;
  private readonly ticketSettingsRepository: TicketSettingsRepository;

  constructor(
    roomRepository: RoomRepository,
    sourceRepository: SourceRepository,
    threatRepository: ThreatRepository,
    spawnSettingsRepository: SpawnSettingsRepository,
    ticketSettingsRepository: TicketSettingsRepository,
  ) {
    this.roomRepository = roomRepository;
    this.sourceRepository = sourceRepository;
    this.threatRepository = threatRepository;
    this.spawnSettingsRepository = spawnSettingsRepository;
    this.ticketSettingsRepository = ticketSettingsRepository;
  }

  read(): GameMetrics {
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    const targetByRoom: Map<string, number> = countTargetByRoom(
      harvestSources,
      this.spawnSettingsRepository.get(),
    );
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const sourcesByRoom: Map<string, Record<string, SourceMetrics>> = readSources(harvestSources);
    const rooms: Record<string, RoomMetrics> = {};
    const tripCounts: Map<string, TripCounts> = countCreepsByTrip();
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const room: Room | undefined = Game.rooms[roomName];
      const controller: StructureController | undefined = room?.controller;
      if (room !== undefined && controller !== undefined) {
        const { stored, capacity } = reserve(room);
        const trips: TripCounts | undefined = tripCounts.get(room.name);
        const threat: RoomThreat | undefined = this.threatRepository.findThreat(room.name);
        const spawns: StructureSpawn[] = room.find(FIND_MY_SPAWNS);
        rooms[room.name] = {
          rcl: controller.level,
          progress: controller.progress,
          progressTotal: controller.progressTotal,
          ticksToDowngrade: controller.ticksToDowngrade,
          downgradeThreshold: ticketSettings.downgradeThreshold,
          energy: room.energyAvailable,
          energyCapacity: room.energyCapacityAvailable,
          storedEnergy: stored,
          storedEnergyCapacity: capacity,
          creepsHarvesting: trips?.harvesting ?? 0,
          creepsDelivering: trips?.delivering ?? 0,
          creepsWaiting: trips?.waiting ?? 0,
          creepsTarget: targetByRoom.get(room.name) ?? 0,
          spawns: spawns.length,
          hostiles: threat?.hostiles ?? 0,
          hostileParts: threat?.parts ?? noHostileParts(),
          sources: sourcesByRoom.get(room.name) ?? {},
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
