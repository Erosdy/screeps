import { describe, expect, it } from "vitest";
import type { Scenario, Sweep } from "../src/scenarios.ts";
import { renderSweepPage } from "../src/sweep-page.ts";
import type { SweepSummary } from "../src/sweep-summary.ts";
import { summarizeSweep } from "../src/sweep-summary.ts";
import { formatTable, toSweepTable } from "../src/sweep-table.ts";
import type { TrialResult } from "../src/trial-result.ts";

/** Un scénario reconnaissable à son nombre de places. */
const scenario = (slots: number): Scenario => ({
  terrain: { slots, sourceDistance: 10, controllerDistance: 10 },
  overrides: {},
});

const TICKS: Readonly<Record<number, readonly (number | undefined)[]>> = {
  1: [1000, 1010, 990, 1020],
  2: [900, 910, 905, 895],
  3: [1015, 1030, 1040, 1050],
  4: [900, undefined, 900, 900],
};

const resultsOf = ({ terrain }: Scenario): TrialResult[] =>
  (TICKS[terrain.slots] ?? []).map((goalTick) => ({
    goalTick,
    roadTick: undefined,
    rcl2Tick: undefined,
    idleShare: 0.1,
  }));

const singleCurve: Sweep = {
  name: "places",
  curves: [{ name: "places", points: [1, 2, 3, 4].map((x) => ({ x, scenario: scenario(x) })) }],
};

const twoCurves: Sweep = {
  name: "places",
  curves: [
    { name: "A", points: [{ x: 5, scenario: scenario(1) }] },
    { name: "B", points: [{ x: 5, scenario: scenario(2) }] },
  ],
};

describe("summarizeSweep", () => {
  it("compare chaque point au premier quand il n'y a qu'une courbe", () => {
    const [first, faster, overlapping] = summarizeSweep(singleCurve, resultsOf).curves[0]?.points ?? [];
    expect(first).toMatchObject({ ticks: { median: 1005, min: 990, max: 1020 }, gap: undefined });
    expect(faster?.gap).toBeCloseTo(902.5 / 1005 - 1);
    expect(faster?.isGapClear).toBe(true);
    expect(overlapping?.gap).toBeGreaterThan(0);
    expect(overlapping?.isGapClear).toBe(false);
  });

  it("ne résume pas un scénario dont une partie a raté l'objectif", () => {
    const missed = summarizeSweep(singleCurve, resultsOf).curves[0]?.points[3];
    expect(missed).toMatchObject({ ticks: undefined, gap: undefined, isGapClear: false });
  });

  it("compare à la première courbe quand il y en a plusieurs", () => {
    const [reference, other] = summarizeSweep(twoCurves, resultsOf).curves;
    expect(reference?.points[0]?.gap).toBeUndefined();
    expect(other?.points[0]?.gap).toBeCloseTo(902.5 / 1005 - 1);
  });
});

describe("toSweepTable", () => {
  it("signale les écarts incertains et les objectifs ratés", () => {
    const table = toSweepTable(summarizeSweep(singleCurve, resultsOf));
    expect(table.columns).toEqual(["places", "ticks", "écart", "idle"]);
    expect(table.rows).toEqual([
      ["1", "1005 (990 à 1020)", "-", "10 %"],
      ["2", "903 (895 à 910)", "-10.2 %", "10 %"],
      ["3", "1035 (1015 à 1050)", "+3.0 %, incertain", "10 %"],
      ["4", "-", "-", "10 %"],
    ]);
  });

  it("aligne les colonnes du texte", () => {
    expect(formatTable({ columns: ["a", "b"], rows: [["100", "x"]] })).toBe("a    b\n100  x");
  });
});

describe("renderSweepPage", () => {
  it("dessine une courbe par config et échappe les noms", () => {
    const summary: SweepSummary = { ...summarizeSweep(twoCurves, resultsOf), name: "a < b" };
    const page = renderSweepPage([summary]);
    expect(page.match(/<polyline/g)).toHaveLength(2);
    expect(page).toContain("a &lt; b");
    expect(page).not.toContain("a < b");
    expect(page).not.toContain("NaN");
  });
});
