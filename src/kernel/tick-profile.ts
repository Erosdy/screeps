/** CPU consommé pendant un tick, en millisecondes CPU. */
export interface TickProfile {
  /** CPU de chaque section mesurée (phases, parse de `Memory`), dans l'ordre d'exécution. */
  readonly sections: Readonly<Record<string, number>>;
  /** CPU total du tick, y compris ce qui n'est dans aucune section. */
  readonly total: number;
}
