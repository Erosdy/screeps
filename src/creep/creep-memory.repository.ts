/**
 * Accès à la mémoire persistée des creeps.
 *
 * Les sources sont passées sous forme de fonctions et relues à chaque appel :
 * `Memory` et `Game` sont recréés à chaque tick, en garder une référence les rendrait périmés.
 */
export interface CreepMemoryRepository {
  /** Supprime la mémoire des creeps qui n'existent plus et renvoie leurs noms. */
  purgeDead(): string[];
}

/**
 * `memory` peut renvoyer `undefined` : `Memory.creeps` n'existe pas tant qu'aucun creep
 * n'a été spawné, malgré ce que disent les types.
 */
export class MemoryCreepRepository implements CreepMemoryRepository {
  constructor(
    private readonly memory: () => Record<string, CreepMemory> | undefined,
    private readonly alive: () => Record<string, Creep>,
  ) {}

  purgeDead(): string[] {
    const memory = this.memory();
    if (memory === undefined) {
      return [];
    }
    const alive = this.alive();
    const dead = Object.keys(memory).filter((name) => !(name in alive));
    for (const name of dead) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- Memory.creeps est un dictionnaire par nom.
      delete memory[name];
    }
    return dead;
  }
}
