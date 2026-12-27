import type { Scenario, Sweep } from "./scenarios.ts";
import type { TrialResult } from "./trial-result.ts";

/** Les parties d'un scénario, une par orientation de la room. */
export interface PointSummary {
  readonly x: number;
  /** Ticks d'arrivée ; absents dès qu'une partie n'a pas atteint l'objectif. */
  readonly ticks: { readonly median: number; readonly min: number; readonly max: number } | undefined;
  readonly averageIdleShare: number;
  /** Écart des médianes avec la référence, négatif si plus rapide. Absent pour la référence. */
  readonly gap: number | undefined;
  /** Faux quand les parties des deux scénarios se chevauchent : l'écart peut n'être que du bruit. */
  readonly isGapClear: boolean;
}

export interface CurveSummary {
  readonly name: string;
  readonly points: readonly PointSummary[];
}

export interface SweepSummary {
  readonly name: string;
  readonly curves: readonly CurveSummary[];
}

type PointTicks = PointSummary["ticks"];

const medianOf = (sortedValues: readonly number[]): number => {
  const middle = (sortedValues.length - 1) / 2;
  const low = sortedValues[Math.floor(middle)] ?? NaN;
  const high = sortedValues[Math.ceil(middle)] ?? NaN;
  return (low + high) / 2;
};

const summarizeTicks = (results: readonly TrialResult[]): PointTicks => {
  const goalTicks = results.map((result) => result.goalTick).filter((tick) => tick !== undefined);
  if (goalTicks.length === 0 || goalTicks.length < results.length) {
    return undefined;
  }
  const sorted = goalTicks.sort((a, b) => a - b);
  return { median: medianOf(sorted), min: Math.min(...sorted), max: Math.max(...sorted) };
};

const compare = (ticks: PointTicks, reference: PointTicks): Pick<PointSummary, "gap" | "isGapClear"> => {
  if (ticks === undefined || reference === undefined) {
    return { gap: undefined, isGapClear: false };
  }
  return {
    gap: ticks.median / reference.median - 1,
    isGapClear: ticks.max < reference.min || ticks.min > reference.max,
  };
};

const averageIdleShareOf = (results: readonly TrialResult[]): number => {
  let total = 0;
  for (const result of results) {
    total += result.idleShare;
  }
  return total / results.length;
};

/** Résume les parties d'un paramètre ; `resultsOf` donne celles d'un scénario. */
export const summarizeSweep = (
  sweep: Sweep,
  resultsOf: (scenario: Scenario) => readonly TrialResult[],
): SweepSummary => {
  const [referenceCurve] = sweep.curves;
  const hasSingleCurve = sweep.curves.length === 1;

  const referenceOf = (curveIndex: number, pointIndex: number): Scenario | undefined => {
    if (hasSingleCurve) {
      return pointIndex === 0 ? undefined : referenceCurve?.points[0]?.scenario;
    }
    return curveIndex === 0 ? undefined : referenceCurve?.points[pointIndex]?.scenario;
  };

  return {
    name: sweep.name,
    curves: sweep.curves.map((curve, curveIndex) => ({
      name: curve.name,
      points: curve.points.map(({ x, scenario }, pointIndex) => {
        const results = resultsOf(scenario);
        const reference: Scenario | undefined = referenceOf(curveIndex, pointIndex);
        const ticks: PointTicks = summarizeTicks(results);
        const referenceTicks: PointTicks =
          reference === undefined ? undefined : summarizeTicks(resultsOf(reference));
        return { x, ticks, averageIdleShare: averageIdleShareOf(results), ...compare(ticks, referenceTicks) };
      }),
    })),
  };
};
