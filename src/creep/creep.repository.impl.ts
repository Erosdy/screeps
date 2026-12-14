import type { CreepRepository } from "./creep.repository";

/**
 * Lit `Memory` et `Game` à chaque appel, sans jamais en garder de référence :
 * ils sont recréés à chaque tick.
 */
export class CreepRepositoryImpl implements CreepRepository {
  purgeDead(): string[] {
    // `Memory.creeps` n'existe pas tant qu'aucun creep n'a été spawné, malgré ce que disent les types :
    // on élargit le type pour forcer la vérification (cast sûr, il ne fait qu'ajouter `undefined`).
    const memory = Memory.creeps as Record<string, CreepMemory> | undefined;
    if (memory === undefined) {
      return [];
    }
    const dead = Object.keys(memory).filter((name) => !(name in Game.creeps));
    for (const name of dead) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- Memory.creeps est un dictionnaire par nom.
      delete memory[name];
    }
    return dead;
  }

  count(): number {
    return Object.keys(Game.creeps).length;
  }
}
