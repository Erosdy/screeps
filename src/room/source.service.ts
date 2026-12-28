import type { CreepRepository } from "../creep/creep.repository";
import type { CreepState } from "../creep/creep-state";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import { findClosest } from "../map/range";
import type { Position } from "../map/position";
import type { HarvestSource } from "./harvest-source";
import type { SourceRepository } from "./source.repository";

/**
 * Règles métier des sources : où envoyer un creep récolter (ADR 0006). Appelé par l'exécution
 * du creep, qui demande « je suis ici, où vais-je récolter ? ».
 */
export class SourceService {
  private readonly sourceRepository: SourceRepository;
  private readonly creepRepository: CreepRepository;
  private readonly logger: Logger;

  constructor(sourceRepository: SourceRepository, creepRepository: CreepRepository, logger: Logger) {
    this.sourceRepository = sourceRepository;
    this.creepRepository = creepRepository;
    this.logger = logger;
  }

  /** La source que le creep a réservée si elle existe encore, sinon une nouvelle réservation. */
  harvestSourceFor(creep: CreepState): HarvestSource | undefined {
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    const reserved: HarvestSource | undefined = harvestSources.find((source) => source.id === creep.sourceId);
    if (reserved !== undefined) {
      return reserved;
    }
    return this.reserveFreeSource(creep.creepName, creep.pos);
  }

  /**
   * Réserve pour le creep la source la plus proche qui a encore une place libre, ou la plus
   * proche tout court si toutes sont prises : le creep attendra son tour. Les places prises
   * sont recomptées à chaque appel d'après les réservations des autres creeps vivants.
   */
  reserveFreeSource(creepName: string, from: Position): HarvestSource | undefined {
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    const reservedSlots: Map<string, number> = this.countReservedSlots(creepName);
    const hasFreeSlot = (source: HarvestSource): boolean =>
      (reservedSlots.get(source.id) ?? 0) < source.slots;
    const freeSources: HarvestSource[] = harvestSources.filter(hasFreeSlot);
    const candidates: HarvestSource[] = freeSources.length > 0 ? freeSources : harvestSources;

    const source: HarvestSource | undefined = findClosest(from, candidates);
    if (source === undefined) {
      return undefined;
    }
    this.creepRepository.setSource(creepName, source.id);
    this.logger.debug(LogEvent.SourceReserved, {
      creep: creepName,
      sourceId: source.id,
      // Places libres avant cette réservation : 0 ou moins, le creep fait la queue.
      freeSlots: source.slots - (reservedSlots.get(source.id) ?? 0),
    });
    return source;
  }

  /** Rend la place du creep, quand il a fini de récolter. */
  releaseSource(creepName: string): void {
    this.creepRepository.setSource(creepName, undefined);
  }

  /** Creeps qui ont réservé chaque source, par id de source, sans compter `exceptCreepName`. */
  countReservedSlots(exceptCreepName?: string): Map<string, number> {
    const creeps: CreepState[] = this.creepRepository.findReady();
    const reservedSlots = new Map<string, number>();
    for (const creep of creeps) {
      if (creep.creepName === exceptCreepName || creep.sourceId === undefined) {
        continue;
      }
      reservedSlots.set(creep.sourceId, (reservedSlots.get(creep.sourceId) ?? 0) + 1);
    }
    return reservedSlots;
  }
}
