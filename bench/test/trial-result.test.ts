import { describe, expect, it } from "vitest";
import type { TickSnapshot } from "../src/trial-result.ts";
import { computeTrialResult, isGoalReached } from "../src/trial-result.ts";

const ROAD_LENGTH = 9;

describe("isGoalReached", () => {
  it("demande la route finie et le RCL 2", () => {
    expect(isGoalReached({ tick: 1, rcl: 1, roads: 9 }, ROAD_LENGTH)).toBe(false);
    expect(isGoalReached({ tick: 1, rcl: 2, roads: 8 }, ROAD_LENGTH)).toBe(false);
    expect(isGoalReached({ tick: 1, rcl: 2, roads: 9 }, ROAD_LENGTH)).toBe(true);
  });
});

describe("computeTrialResult", () => {
  it("retient le premier tick de chaque étape", () => {
    const snapshots: TickSnapshot[] = [
      { tick: 1, rcl: 1, roads: 0 },
      { tick: 2, rcl: 2, roads: 8 },
      { tick: 3, rcl: 2, roads: 9 },
      { tick: 4, rcl: 2, roads: 9 },
    ];
    expect(computeTrialResult(snapshots, ROAD_LENGTH)).toEqual({ goalTick: 3, roadTick: 3, rcl2Tick: 2 });
  });

  it("laisse absentes les étapes non atteintes", () => {
    expect(computeTrialResult([{ tick: 1, rcl: 1, roads: 9 }], ROAD_LENGTH)).toEqual({
      goalTick: undefined,
      roadTick: 1,
      rcl2Tick: undefined,
    });
  });
});
