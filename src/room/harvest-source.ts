import type { Position } from "../assignment/position";

/** Une source d'énergie et le nombre de creeps qui peuvent la récolter en même temps. */
export interface HarvestSource {
  readonly id: Id<Source>;
  readonly pos: Position;
  /** Cases praticables autour de la source : au plus 8, moins les murs. */
  readonly slots: number;
}
