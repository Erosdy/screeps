import { BodyPartCost } from "./body-part-cost";
import { SpawnBudget } from "./spawn-budget";
import { SpawnConfig } from "./spawn-config";
import type { SpawnContext } from "./spawn-context";

interface WorkerBody {
  readonly parts: BodyPartConstant[];
  readonly cost: number;
  readonly budget: SpawnBudget;
}

/**
 * Le corps du prochain creep polyvalent : le motif `WORK, CARRY, MOVE` répété autant que le
 * budget le permet. Le budget est la capacité d'énergie de la room, pour des creeps aussi gros
 * que possible ; sous `SpawnConfig.recoveryBelowCreeps` creeps (zéro, par défaut), c'est l'énergie disponible, sinon personne ne remplirait les
 * extensions et la room ne redémarrerait jamais. Corps vide si le budget ne couvre pas un motif.
 */
export const workerBodyFor = (context: SpawnContext): WorkerBody => {
  const { spawn } = context;
  const budget: SpawnBudget =
    context.roomCreepCount < SpawnConfig.recoveryBelowCreeps ? SpawnBudget.Recovery : SpawnBudget.Capacity;
  const energy: number = budget === SpawnBudget.Recovery ? spawn.energyAvailable : spawn.energyCapacity;
  const pattern: readonly BodyPartConstant[] = SpawnConfig.workerPattern;
  let patternCost = 0;
  for (const part of pattern) {
    patternCost += BodyPartCost[part];
  }
  const patterns: number = Math.min(Math.floor(energy / patternCost), SpawnConfig.maxPatterns);
  const parts: BodyPartConstant[] = [];
  for (let index = 0; index < patterns; index++) {
    parts.push(...pattern);
  }
  return { parts, cost: patterns * patternCost, budget };
};
