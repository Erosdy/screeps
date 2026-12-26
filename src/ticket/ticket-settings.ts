/** Les réglages du découpage en tickets, à faire varier pour accélérer l'early. */
export interface TicketSettings {
  /**
   * Plus la priorité est haute, plus le ticket est pris tôt (ADR 0006). Les tickets spawn ne
   * sont jamais en concurrence avec ceux des creeps : leur priorité ne sert qu'entre eux.
   */
  readonly priority: {
    readonly upgrade: number;
    readonly build: number;
    readonly fill: number;
    readonly spawn: number;
  };
  /** Énergie livrée par ticket fill : ce que porte un creep de base (`WORK, CARRY, MOVE`). */
  readonly energyPerFillTicket: number;
  /** Énergie de chantier par ticket build, pour la même raison. */
  readonly energyPerBuildTicket: number;
  /** Au-delà, un gros chantier aspirerait toute la colonie et rien d'autre n'avancerait. */
  readonly maxCreepsPerSite: number;
}
