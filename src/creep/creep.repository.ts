/**
 * Accès aux données persistées des creeps.
 */
export interface CreepRepository {
  /** Supprime la mémoire des creeps qui n'existent plus et renvoie leurs noms. */
  purgeDead(): string[];

  /** Nombre de creeps vivants. */
  count(): number;
}
