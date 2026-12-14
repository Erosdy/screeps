import type { EnergyStructure } from "./energy-structure";

/** Accès aux spawns et extensions des rooms possédées. */
export interface EnergyStructureRepository {
  /** Tous les spawns et extensions de nos rooms, pleins compris. */
  findAll(): EnergyStructure[];
}
