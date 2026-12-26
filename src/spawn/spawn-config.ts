import type { PopulationInput } from "./population-input";

/**
 * Les réglages du spawn, à faire varier pour accélérer l'early sans assécher les sources.
 * Les métriques disent si on va trop loin : une source à 0 bien avant sa régénération ou des
 * creeps qui attendent (`creepsWaiting`) veulent dire trop de creeps.
 */
export const SpawnConfig = {
  /** Population cible d'une room. Une fonction, pour pouvoir la rendre dynamique. */
  populationTarget: (room: PopulationInput): number => room.harvestSlots,
  /**
   * Sous ce nombre de creeps dans la room, on spawn avec l'énergie disponible plutôt que
   * d'attendre la capacité pleine : à 1, seulement pour redémarrer une room vide.
   */
  recoveryBelowCreeps: 1,
  /** Motif répété dans le corps d'un creep polyvalent. */
  workerPattern: ["work", "carry", "move"] satisfies BodyPartConstant[],
  /** Répétitions au plus : 16 motifs de 3 parts = 48 parts, sous la limite de 50. */
  maxPatterns: 16,
} as const;
