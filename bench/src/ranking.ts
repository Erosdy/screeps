import type { TrialResult } from "./trial-result.ts";

/** Le bilan d'une config sur toutes les rooms. */
export interface ConfigSummary {
  readonly name: string;
  /** Tick où l'objectif est atteint dans chaque room, dans l'ordre des rooms. */
  readonly goalTicks: readonly (number | undefined)[];
  /** Écart de chaque room avec la référence, dans l'ordre des rooms : -0.1 veut dire 10 % plus rapide. */
  readonly gaps: readonly (number | undefined)[];
  /** Absent dès qu'une room n'a pas atteint l'objectif : la moyenne des autres serait trompeuse. */
  readonly averageGap: number | undefined;
  readonly averageIdleShare: number;
}

const average = (values: readonly number[]): number => {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total / values.length;
};

/** Écart du tick d'arrivée : négatif, la partie est plus rapide que la référence. */
export const computeGap = (result: TrialResult, reference: TrialResult | undefined): number | undefined => {
  if (result.goalTick === undefined || reference?.goalTick === undefined) {
    return undefined;
  }
  return result.goalTick / reference.goalTick - 1;
};

/** Résume les parties d'une config, `results` et `references` étant dans l'ordre des rooms. */
export const summarizeConfig = (
  name: string,
  results: readonly TrialResult[],
  references: readonly TrialResult[],
): ConfigSummary => {
  const gaps = results.map((result, index) => computeGap(result, references[index]));
  const reachedGaps = gaps.filter((gap) => gap !== undefined);
  return {
    name,
    goalTicks: results.map((result) => result.goalTick),
    gaps,
    averageGap: reachedGaps.length === gaps.length ? average(reachedGaps) : undefined,
    averageIdleShare: average(results.map((result) => result.idleShare)),
  };
};

/** De la plus rapide à la plus lente, les configs sans écart moyen à la fin. */
export const rankConfigs = (summaries: readonly ConfigSummary[]): ConfigSummary[] =>
  [...summaries].sort((a, b) => {
    if (a.averageGap === undefined || b.averageGap === undefined) {
      return Number(a.averageGap === undefined) - Number(b.averageGap === undefined);
    }
    return a.averageGap - b.averageGap;
  });
