import type { SpawnSettings } from "./spawn-settings";

/**
 * Réglages du spawn par défaut, surchargeables à chaud par `Memory.config.spawn`.
 * Les métriques disent si on va trop loin : une source à 0 bien avant sa régénération ou des
 * creeps qui attendent (`creepsWaiting`) veulent dire trop de creeps.
 */
export const SpawnConfig: SpawnSettings = {
  creepsPerSlot: 1,
  recoveryBelowCreeps: 1,
  workerPattern: ["work", "carry", "move"],
  maxPatterns: 16,
};
