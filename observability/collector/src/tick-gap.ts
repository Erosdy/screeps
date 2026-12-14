/** Ticks absents entre deux ticks reçus : `after` et `before` exclus. */
export interface TickGap {
  readonly after: number;
  readonly before: number;
}
