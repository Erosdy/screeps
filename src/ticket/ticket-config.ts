/** Les réglages du découpage en tickets, à faire varier pour accélérer l'early. */
export const TicketConfig = {
  /**
   * Plus la priorité est haute, plus le ticket est pris tôt (ADR 0006). Les tickets spawn ne
   * sont jamais en concurrence avec ceux des creeps : leur priorité ne sert qu'entre eux.
   */
  priority: { upgrade: 1, build: 2, fill: 3, spawn: 4 },
  /** Énergie livrée par ticket fill : ce que porte un creep de base (`WORK, CARRY, MOVE`). */
  energyPerFillTicket: 50,
  /** Énergie de chantier par ticket build, pour la même raison. */
  energyPerBuildTicket: 50,
  /** Au-delà, un gros chantier aspirerait toute la colonie et rien d'autre n'avancerait. */
  maxCreepsPerSite: 3,
} as const;
