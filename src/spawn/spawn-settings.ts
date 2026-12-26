/** Les réglages du spawn, à faire varier pour accélérer l'early sans assécher les sources. */
export interface SpawnSettings {
  /** Creeps visés par place pour récolter : au-delà de 1, on compte sur les places libérées pendant les trajets. */
  readonly creepsPerSlot: number;
  /**
   * Sous ce nombre de creeps dans la room, on spawn avec l'énergie disponible plutôt que
   * d'attendre la capacité pleine : à 1, seulement pour redémarrer une room vide.
   */
  readonly recoveryBelowCreeps: number;
  /** Motif répété dans le corps d'un creep polyvalent. */
  readonly workerPattern: readonly BodyPartConstant[];
  /** Répétitions au plus du motif, en plus de la limite de 50 parts par creep. */
  readonly maxPatterns: number;
}
