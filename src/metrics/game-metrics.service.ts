import type { CreepState } from "../creep/creep-state";
import type { CreepRepository } from "../creep/creep.repository";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
import type { SourceService } from "../room/source.service";
import type { PopulationService } from "../spawn/population.service";
import { noHostileParts } from "../threat/no-hostile-parts";
import type { RoomThreat } from "../threat/room-threat";
import type { ThreatRepository } from "../threat/threat.repository";
import type { TicketSettings } from "../ticket/ticket-settings";
import type { TicketSettingsRepository } from "../ticket/ticket-settings.repository";
import type { GameMetrics } from "./game-metrics";
import type { GameState } from "./game-state";
import type { GameStateRepository } from "./game-state.repository";
import type { RoomMetrics } from "./room-metrics";
import type { RoomState } from "./room-state";
import type { SourceEnergy } from "./source-energy";
import type { SourceMetrics } from "./source-metrics";

interface TripCounts {
  harvesting: number;
  delivering: number;
  waiting: number;
}

/**
 * Complète l'état lu dans `Game` par ce que le bot en déduit. Les règles métier (population cible,
 * places réservées) sont demandées aux services qui les appliquent, jamais recalculées ici : une
 * métrique ne peut pas diverger de ce que fait le bot.
 */
export class GameMetricsService {
  private readonly gameStateRepository: GameStateRepository;
  private readonly sourceRepository: SourceRepository;
  private readonly creepRepository: CreepRepository;
  private readonly threatRepository: ThreatRepository;
  private readonly ticketSettingsRepository: TicketSettingsRepository;
  private readonly populationService: PopulationService;
  private readonly sourceService: SourceService;

  constructor(
    gameStateRepository: GameStateRepository,
    sourceRepository: SourceRepository,
    creepRepository: CreepRepository,
    threatRepository: ThreatRepository,
    ticketSettingsRepository: TicketSettingsRepository,
    populationService: PopulationService,
    sourceService: SourceService,
  ) {
    this.gameStateRepository = gameStateRepository;
    this.sourceRepository = sourceRepository;
    this.creepRepository = creepRepository;
    this.threatRepository = threatRepository;
    this.ticketSettingsRepository = ticketSettingsRepository;
    this.populationService = populationService;
    this.sourceService = sourceService;
  }

  read(): GameMetrics {
    const gameState: GameState = this.gameStateRepository.read();
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const targetByRoom: Map<string, number> = this.populationService.targetByRoom();
    const tripsByRoom: Map<string, TripCounts> = this.countCreepsByTrip();
    const sourcesByRoom: Map<string, Record<string, SourceMetrics>> = this.readSources(gameState);

    const rooms: Record<string, RoomMetrics> = {};
    const roomStates: [string, RoomState][] = Object.entries(gameState.rooms);
    for (const [roomName, roomState] of roomStates) {
      const trips: TripCounts | undefined = tripsByRoom.get(roomName);
      const threat: RoomThreat | undefined = this.threatRepository.findThreat(roomName);
      rooms[roomName] = {
        ...roomState,
        downgradeThreshold: ticketSettings.downgradeThreshold,
        creepsHarvesting: trips?.harvesting ?? 0,
        creepsDelivering: trips?.delivering ?? 0,
        creepsWaiting: trips?.waiting ?? 0,
        creepsTarget: targetByRoom.get(roomName) ?? 0,
        hostiles: threat?.hostiles ?? 0,
        hostileParts: threat?.parts ?? noHostileParts(),
        sources: sourcesByRoom.get(roomName) ?? {},
      };
    }
    return {
      bucket: gameState.bucket,
      cpuLimit: gameState.cpuLimit,
      creeps: gameState.creeps,
      rooms,
    };
  }

  /** Creeps sortis du spawn, par room et par moitié de trajet (ADR 0006). */
  private countCreepsByTrip(): Map<string, TripCounts> {
    const tripsByRoom = new Map<string, TripCounts>();
    const creeps: CreepState[] = this.creepRepository.findReady();
    for (const creep of creeps) {
      const roomName = creep.pos.roomName;
      const trips: TripCounts = tripsByRoom.get(roomName) ?? { harvesting: 0, delivering: 0, waiting: 0 };
      tripsByRoom.set(roomName, trips);
      if (!creep.working) {
        trips.harvesting++;
      } else if (creep.ticketId === undefined) {
        trips.waiting++;
      } else {
        trips.delivering++;
      }
    }
    return tripsByRoom;
  }

  /** Énergie, places et réservations de chaque source, par room puis par id. */
  private readSources(gameState: GameState): Map<string, Record<string, SourceMetrics>> {
    const reservedSlots: Map<string, number> = this.sourceService.countReservedSlots();
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    const sourcesByRoom = new Map<string, Record<string, SourceMetrics>>();
    for (const harvestSource of harvestSources) {
      const sourceEnergy: SourceEnergy | undefined = gameState.sources[harvestSource.id];
      if (sourceEnergy === undefined) {
        continue;
      }
      const roomName = harvestSource.pos.roomName;
      const roomSources: Record<string, SourceMetrics> = sourcesByRoom.get(roomName) ?? {};
      roomSources[harvestSource.id] = {
        ...sourceEnergy,
        slots: harvestSource.slots,
        reserved: reservedSlots.get(harvestSource.id) ?? 0,
      };
      sourcesByRoom.set(roomName, roomSources);
    }
    return sourcesByRoom;
  }
}
