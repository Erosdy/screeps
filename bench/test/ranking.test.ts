import { describe, expect, it } from "vitest";
import { rankConfigs, summarizeConfig } from "../src/ranking.ts";
import type { TrialResult } from "../src/trial-result.ts";

const result = (goalTick: number | undefined, idleShare = 0): TrialResult => ({
  goalTick,
  roadTick: undefined,
  rcl2Tick: undefined,
  idleShare,
});

describe("summarizeConfig", () => {
  it("donne le même poids à chaque room, quelle que soit la durée de la partie", () => {
    const summary = summarizeConfig("a", [result(500, 0.1), result(2000, 0.3)], [result(1000), result(2000)]);
    expect(summary).toEqual({
      name: "a",
      goalTicks: [500, 2000],
      gaps: [-0.5, 0],
      averageGap: -0.25,
      averageIdleShare: 0.2,
    });
  });

  it("n'a pas d'écart moyen si une room n'a pas atteint l'objectif", () => {
    const summary = summarizeConfig("a", [result(500), result(undefined)], [result(1000), result(2000)]);
    expect(summary.gaps).toEqual([-0.5, undefined]);
    expect(summary.averageGap).toBeUndefined();
  });
});

describe("rankConfigs", () => {
  it("classe de la plus rapide à la plus lente, sans écart moyen à la fin", () => {
    const reference = [result(1000)];
    const summaries = [
      summarizeConfig("échec", [result(undefined)], reference),
      summarizeConfig("défaut", [result(1000)], reference),
      summarizeConfig("lente", [result(1200)], reference),
      summarizeConfig("rapide", [result(900)], reference),
    ];
    expect(rankConfigs(summaries).map((summary) => summary.name)).toEqual([
      "rapide",
      "défaut",
      "lente",
      "échec",
    ]);
  });
});
