import type { HarvestSource } from "./harvest-source";

/** Accès aux sources des rooms possédées. */
export interface SourceRepository {
  findAll(): HarvestSource[];
}
