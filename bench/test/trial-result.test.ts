import { describe, expect, it } from "vitest";
import type { TickSnapshot } from "../src/trial-result.ts";
import { computeTrialResult } from "../src/trial-result.ts";

const levels = { 1: 200, 2: 45_000 };

const snapshot = (fields: Partial<TickSnapshot>): TickSnapshot => ({
  tick: 1,
  rcl: 1,
  progress: 0,
  sourceEnergies: [3000, 3000],
  ...fields,
});

describe("computeTrialResult", () => {
  it("ajoute les points des niveaux déjà passés", () => {
    const result = computeTrialResult([snapshot({ tick: 1500, rcl: 3, progress: 754 })], levels);
    expect(result.controllerPoints).toBe(200 + 45_000 + 754);
  });

  it("retient le premier tick au RCL 2", () => {
    const result = computeTrialResult(
      [snapshot({ tick: 1 }), snapshot({ tick: 2, rcl: 2 }), snapshot({ tick: 3, rcl: 2 })],
      levels,
    );
    expect(result.rcl2Tick).toBe(2);
  });

  it("laisse le tick du RCL 2 absent s'il n'est pas atteint", () => {
    expect(computeTrialResult([snapshot({})], levels).rcl2Tick).toBeUndefined();
  });

  it("moyenne le temps à vide sur toutes les sources", () => {
    const result = computeTrialResult(
      [snapshot({ sourceEnergies: [0, 3000] }), snapshot({ sourceEnergies: [10, 3000] })],
      levels,
    );
    expect(result.emptySourceRatio).toBe(0.25);
  });

  it("refuse une partie sans tick", () => {
    expect(() => computeTrialResult([], levels)).toThrow("Aucun tick");
  });
});
