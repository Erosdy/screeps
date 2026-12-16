import { findClosest } from "../map/range";
import type { Position } from "../map/position";
import type { HarvestSource } from "./harvest-source";
import type { SourceRepository } from "./source.repository";

/** Règles métier des sources : où envoyer un creep récolter. */
export class SourceService {
  private readonly sources: SourceRepository;

  constructor(sources: SourceRepository) {
    this.sources = sources;
  }

  findAll(): HarvestSource[] {
    return this.sources.findAll();
  }

  /**
   * La source la plus proche qui a encore une place libre, ou la plus proche tout court si
   * toutes sont prises : le creep attendra son tour.
   */
  pickForHarvest(
    from: Position,
    harvestSources: readonly HarvestSource[],
    reservedSlots: ReadonlyMap<string, number>,
  ): HarvestSource | undefined {
    const hasFreeSlot = (source: HarvestSource): boolean =>
      (reservedSlots.get(source.id) ?? 0) < source.slots;
    const freeSources: HarvestSource[] = harvestSources.filter(hasFreeSlot);
    const candidates: readonly HarvestSource[] = freeSources.length > 0 ? freeSources : harvestSources;
    return findClosest(from, candidates);
  }
}
