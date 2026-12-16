import { ReleaseReason } from "../assignment/release-reason";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceService } from "../room/source.service";
import type { CreepRepository } from "./creep.repository";
import type { CreepState } from "./creep-state";

const isFull = (creep: CreepState): boolean =>
  creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;

/**
 * Fait avancer le cycle de chaque creep : récolter jusqu'à être plein, puis consommer jusqu'à
 * être vide (ADR 0006).
 * 1. `working` passe à vrai quand le creep devient plein, à faux quand il redevient vide ;
 * 2. en fin de trajet (`working` repasse à faux), le ticket est libéré ;
 * 3. pour récolter, le creep réserve une place à une source, et la rend en passant `working`.
 * Les places prises sont recomptées à chaque tick d'après les réservations des creeps vivants.
 */
export class CreepCycleService {
  private readonly creeps: CreepRepository;
  private readonly sources: SourceService;
  private readonly log: Logger;

  constructor(creeps: CreepRepository, sources: SourceService, log: Logger) {
    this.creeps = creeps;
    this.sources = sources;
    this.log = log;
  }

  advance(): void {
    const creeps: CreepState[] = this.creeps.findReady();
    const harvestSources: HarvestSource[] = this.sources.findAll();
    const reservedSlots = new Map<string, number>();
    const creepsWithoutSource: CreepState[] = [];

    for (const creep of creeps) {
      const working: boolean = this.updateWorking(creep);
      if (creep.working && !working && creep.ticketId !== undefined) {
        this.creeps.clearTicket(creep.creepName);
        this.log.debug(LogEvent.TicketReleased, {
          creep: creep.creepName,
          ticketId: creep.ticketId,
          reason: ReleaseReason.Done,
        });
      }
      if (working) {
        this.giveBackSource(creep);
        continue;
      }
      const sourceId: string | undefined = creep.sourceId;
      const sourceStillExists = harvestSources.some((source) => source.id === sourceId);
      if (sourceId !== undefined && sourceStillExists) {
        reservedSlots.set(sourceId, (reservedSlots.get(sourceId) ?? 0) + 1);
        continue;
      }
      creepsWithoutSource.push(creep);
    }

    for (const creep of creepsWithoutSource) {
      const source: HarvestSource | undefined = this.sources.pickForHarvest(
        creep.pos,
        harvestSources,
        reservedSlots,
      );
      if (source === undefined) {
        continue;
      }
      this.creeps.setSource(creep.creepName, source.id);
      reservedSlots.set(source.id, (reservedSlots.get(source.id) ?? 0) + 1);
    }
  }

  /** Bascule `working` et renvoie sa nouvelle valeur. */
  private updateWorking(creep: CreepState): boolean {
    if (!creep.working && isFull(creep)) {
      this.creeps.setWorking(creep.creepName, true);
      return true;
    }
    if (creep.working && creep.energy === 0) {
      this.creeps.setWorking(creep.creepName, false);
      return false;
    }
    return creep.working;
  }

  private giveBackSource(creep: CreepState): void {
    if (creep.sourceId !== undefined) {
      this.creeps.setSource(creep.creepName, undefined);
    }
  }
}
