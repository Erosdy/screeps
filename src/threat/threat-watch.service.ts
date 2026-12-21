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
  private readonly rooms: RoomRepository;
  private readonly threats: ThreatRepository;
  private readonly lossService: LossService;
  private readonly creeps: CreepRepository;
  private readonly spawns: SpawnRepository;
  private readonly log: Logger;
  /** Tick d'arrivée des hostiles, par room occupée. */
  private readonly hostilesSince = new Map<string, number>();
  /** Tick où la colonie est morte ; `undefined` tant qu'elle vit. */
  private deadSince: number | undefined;

  constructor(
    rooms: RoomRepository,
    threats: ThreatRepository,
    lossService: LossService,
    creeps: CreepRepository,
    spawns: SpawnRepository,
    log: Logger,
  ) {
    this.rooms = rooms;
    this.threats = threats;
    this.lossService = lossService;
    this.creeps = creeps;
    this.spawns = spawns;
    this.log = log;
  }

  watch(tick: number): void {
    const roomNames: string[] = this.rooms.findOwnedNames();
    for (const roomName of roomNames) {
      const threat: RoomThreat | undefined = this.threats.findThreat(roomName);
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
      this.log.warn(LogEvent.HostilesSeen, {
        room: roomName,
        hostiles: threat.hostiles,
        owners: threat.owners.join(","),
        ...threat.parts,
      });
    }
    if (threat.hostiles === 0 && since !== undefined) {
      this.hostilesSince.delete(roomName);
      this.log.info(LogEvent.HostilesLeft, { room: roomName, ticks: tick - since });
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
        this.log.warn(LogEvent.CreepKilled, { creep: loss.creepName, room: roomName });
        continue;
      }
      const fields = { room: roomName, structureType: loss.type, id: loss.id };
      if (loss.type === "spawn") {
        this.log.error(LogEvent.StructureDestroyed, fields);
        continue;
      }
      this.log.warn(LogEvent.StructureDestroyed, fields);
    }
  }

  private watchColony(tick: number): void {
    const dead: boolean = this.spawns.count() === 0 && this.creeps.count() === 0;
    if (dead && this.deadSince === undefined) {
      this.deadSince = tick;
      this.log.error(LogEvent.ColonyDead);
      return;
    }
    if (!dead && this.deadSince !== undefined) {
      this.log.info(LogEvent.ColonyRevived, { ticks: tick - this.deadSince });
      this.deadSince = undefined;
    }
  }
}
