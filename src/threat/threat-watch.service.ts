import type { CreepRepository } from "../creep/creep.repository";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { RoomRepository } from "../room/room.repository";
import type { SpawnRepository } from "../spawn/spawn.repository";
import type { LossService } from "./loss.service";
import type { LostObject } from "./lost-object";
import type { RoomThreat } from "./room-threat";
import type { ThreatRepository } from "./threat.repository";

/**
 * Journalise les agressions : arrivée et départ des hostiles, pertes subies, colonie morte.
 * Retient dans le heap depuis quand chaque room est occupée et depuis quand la colonie est morte,
 * pour ne logger qu'aux changements. Après un global reset, on relogge au pire une fois.
 */
export class ThreatWatchService {
  private readonly roomRepository: RoomRepository;
  private readonly threatRepository: ThreatRepository;
  private readonly lossService: LossService;
  private readonly creepRepository: CreepRepository;
  private readonly spawnRepository: SpawnRepository;
  private readonly logger: Logger;
  /** Tick d'arrivée des hostiles, par room occupée. */
  private readonly hostilesSince = new Map<string, number>();
  /** Tick où la colonie est morte ; `undefined` tant qu'elle vit. */
  private deadSince: number | undefined;

  constructor(
    roomRepository: RoomRepository,
    threatRepository: ThreatRepository,
    lossService: LossService,
    creepRepository: CreepRepository,
    spawnRepository: SpawnRepository,
    logger: Logger,
  ) {
    this.roomRepository = roomRepository;
    this.threatRepository = threatRepository;
    this.lossService = lossService;
    this.creepRepository = creepRepository;
    this.spawnRepository = spawnRepository;
    this.logger = logger;
  }

  watch(tick: number): void {
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const threat: RoomThreat | undefined = this.threatRepository.findThreat(roomName);
      if (threat !== undefined) {
        this.watchHostiles(roomName, threat, tick);
      }
      this.reportLosses(roomName, this.lossService.findLosses(roomName));
    }
    this.forgetLostRooms(roomNames);
    this.watchColony(tick);
  }

  private watchHostiles(roomName: string, threat: RoomThreat, tick: number): void {
    const since: number | undefined = this.hostilesSince.get(roomName);
    if (threat.hostiles > 0 && since === undefined) {
      this.hostilesSince.set(roomName, tick);
      this.logger.warn(LogEvent.HostilesSeen, {
        room: roomName,
        hostiles: threat.hostiles,
        owners: threat.owners.join(","),
        ...threat.parts,
      });
    }
    if (threat.hostiles === 0 && since !== undefined) {
      this.hostilesSince.delete(roomName);
      this.logger.info(LogEvent.HostilesLeft, { room: roomName, ticks: tick - since });
    }
  }

  /** Une room perdue n'est plus surveillée : `colony.dead` ou `structure.destroyed` en parlent déjà. */
  private forgetLostRooms(ownedRoomNames: readonly string[]): void {
    const occupiedRooms: string[] = [...this.hostilesSince.keys()];
    for (const roomName of occupiedRooms) {
      if (!ownedRoomNames.includes(roomName)) {
        this.hostilesSince.delete(roomName);
      }
    }
  }

  private reportLosses(roomName: string, losses: readonly LostObject[]): void {
    for (const loss of losses) {
      if (loss.creepName !== undefined) {
        this.logger.warn(LogEvent.CreepKilled, { creep: loss.creepName, room: roomName });
        continue;
      }
      const fields = { room: roomName, structureType: loss.type, id: loss.id };
      if (loss.type === "spawn") {
        this.logger.error(LogEvent.StructureDestroyed, fields);
        continue;
      }
      this.logger.warn(LogEvent.StructureDestroyed, fields);
    }
  }

  private watchColony(tick: number): void {
    const dead: boolean = this.spawnRepository.count() === 0 && this.creepRepository.count() === 0;
    if (dead && this.deadSince === undefined) {
      this.deadSince = tick;
      this.logger.error(LogEvent.ColonyDead);
      return;
    }
    if (!dead && this.deadSince !== undefined) {
      this.logger.info(LogEvent.ColonyRevived, { ticks: tick - this.deadSince });
      this.deadSince = undefined;
    }
  }
}
