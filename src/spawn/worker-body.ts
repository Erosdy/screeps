import { SpawnBudget } from "./spawn-budget";
import type { SpawnContext } from "./spawn-context";

/** Un motif `WORK, CARRY, MOVE` : 100 + 50 + 50 d'énergie. */
const PATTERN: readonly BodyPartConstant[] = ["work", "carry", "move"];
const PATTERN_COST = 200;
/** 16 motifs = 48 parts, sous la limite de 50 parts par creep. */
const MAX_PATTERNS = 16;

interface WorkerBody {
  readonly parts: BodyPartConstant[];
  readonly cost: number;
  readonly budget: SpawnBudget;
}

/**
 * Le corps du prochain creep polyvalent : le motif `WORK, CARRY, MOVE` répété autant que le
 * budget le permet. Le budget est la capacité d'énergie de la room, pour des creeps aussi gros
 * que possible ; à zéro creep, c'est l'énergie disponible, sinon personne ne remplirait les
 * extensions et la room ne redémarrerait jamais. Corps vide si le budget ne couvre pas un motif.
 */
export const workerBodyFor = (context: SpawnContext): WorkerBody => {
  const { spawn } = context;
  const budget: SpawnBudget = context.roomCreepCount === 0 ? SpawnBudget.Recovery : SpawnBudget.Capacity;
  const energy: number = budget === SpawnBudget.Recovery ? spawn.energyAvailable : spawn.energyCapacity;
  const patterns: number = Math.min(Math.floor(energy / PATTERN_COST), MAX_PATTERNS);
  const parts: BodyPartConstant[] = [];
  for (let index = 0; index < patterns; index++) {
    parts.push(...PATTERN);
  }
  return { parts, cost: patterns * PATTERN_COST, budget };
};
