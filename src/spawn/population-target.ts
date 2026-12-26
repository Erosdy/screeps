import type { SpawnSettings } from "./spawn-settings";

/** Population cible d'une room : ses places pour récolter, multipliées par `creepsPerSlot`. */
export const populationTarget = (harvestSlots: number, spawnSettings: SpawnSettings): number =>
  Math.ceil(harvestSlots * spawnSettings.creepsPerSlot);
