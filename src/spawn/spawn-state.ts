/** Un spawn libre (qui ne fabrique pas de creep) et l'énergie de sa room, pour le tick courant. */
export interface SpawnState {
  readonly spawnName: string;
  readonly roomName: string;
  /** Énergie disponible dans les spawns et extensions de la room. */
  readonly energyAvailable: number;
  /** Capacité des spawns et extensions de la room. */
  readonly energyCapacity: number;
}
