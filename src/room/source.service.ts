import type { CreepRepository } from "../creep/creep.repository";
import type { CreepState } from "../creep/creep-state";
import { findClosest } from "../map/range";
import type { Position } from "../map/position";
import type { HarvestSource } from "./harvest-source";
import type { SourceRepository } from "./source.repository";

/**
 * Règles métier des sources : où envoyer un creep récolter (ADR 0006). Appelé par l'exécution
 * du creep, qui demande « je suis ici, où vais-je récolter ? ».
 */
export class SourceService {
  private readonly sources: SourceRepository;
  private readonly creeps: CreepRepository;

  constructor(sources: SourceRepository, creeps: CreepRepository) {
    this.sources = sources;
    this.creeps = creeps;
  }

  /**
   * Réserve pour le creep la source la plus proche qui a encore une place libre, ou la plus
   * proche tout court si toutes sont prises : le creep attendra son tour. Les places prises
   * sont recomptées à chaque appel d'après les réservations des autres creeps vivants.
   */
  reserveFreeSource(creepName: string, from: Position): HarvestSource | undefined {
    const harvestSources: HarvestSource[] = this.sources.findAll();
    const reservedSlots: Map<string, number> = this.countReservedSlots(creepName);
    const hasFreeSlot = (source: HarvestSource): boolean =>
      (reservedSlots.get(source.id) ?? 0) < source.slots;
    const freeSources: HarvestSource[] = harvestSources.filter(hasFreeSlot);
    const candidates: HarvestSource[] = freeSources.length > 0 ? freeSources : harvestSources;

    const source: HarvestSource | undefined = findClosest(from, candidates);
    if (source !== undefined) {
      this.creeps.setSource(creepName, source.id);
    }
    return source;
  }

  /** Rend la place du creep, quand il a fini de récolter. */
  releaseSource(creepName: string): void {
    this.creeps.setSource(creepName, undefined);
  }

  private countReservedSlots(exceptCreepName: string): Map<string, number> {
    const creeps: CreepState[] = this.creeps.findReady();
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
