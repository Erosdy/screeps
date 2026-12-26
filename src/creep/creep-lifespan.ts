/** Un de nos creeps vu de l'extérieur : de quoi le reconnaître et savoir s'il va mourir de vieillesse. */
export interface CreepLifespan {
  readonly id: string;
  readonly creepName: string;
  /** Ticks restants ; `undefined` tant qu'il est en train de spawner. */
  readonly ticksToLive: number | undefined;
}
