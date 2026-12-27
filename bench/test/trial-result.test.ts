import { describe, expect, it } from "vitest";
import type { CreepSnapshot, TickSnapshot } from "../src/trial-result.ts";
import { computeTrialResult, isGoalReached } from "../src/trial-result.ts";

const ROAD_LENGTH = 9;

const snapshot = (values: Partial<TickSnapshot>): TickSnapshot => ({
  tick: 1,
  rcl: 1,
  roads: 0,
  creeps: [],
  ...values,
});
const creep = (values: Partial<CreepSnapshot>): CreepSnapshot => ({
  id: "a",
  x: 10,
  y: 10,
  energy: 0,
  fatigue: 0,
  ...values,
});

describe("isGoalReached", () => {
  it("demande la route finie et le RCL 2", () => {
    expect(isGoalReached(snapshot({ rcl: 1, roads: 9 }), ROAD_LENGTH)).toBe(false);
    expect(isGoalReached(snapshot({ rcl: 2, roads: 8 }), ROAD_LENGTH)).toBe(false);
    expect(isGoalReached(snapshot({ rcl: 2, roads: 9 }), ROAD_LENGTH)).toBe(true);
  });
});

describe("computeTrialResult", () => {
  it("retient le premier tick de chaque étape", () => {
    const snapshots: TickSnapshot[] = [
      snapshot({ tick: 1, rcl: 1, roads: 0 }),
      snapshot({ tick: 2, rcl: 2, roads: 8 }),
      snapshot({ tick: 3, rcl: 2, roads: 9 }),
      snapshot({ tick: 4, rcl: 2, roads: 9 }),
    ];
    expect(computeTrialResult(snapshots, ROAD_LENGTH)).toMatchObject({
      goalTick: 3,
      roadTick: 3,
      rcl2Tick: 2,
    });
  });

  it("laisse absentes les étapes non atteintes", () => {
    expect(computeTrialResult([snapshot({ rcl: 1, roads: 9 })], ROAD_LENGTH)).toEqual({
      goalTick: undefined,
      roadTick: 1,
      rcl2Tick: undefined,
      idleShare: 0,
    });
  });

  it("compte inactif un creep qui ne bouge pas et ne travaille pas", () => {
    const snapshots: TickSnapshot[] = [
      snapshot({ creeps: [creep({})] }),
      snapshot({ creeps: [creep({ x: 11 })] }), // bouge
      snapshot({ creeps: [creep({ x: 11, energy: 2 })] }), // récolte
      snapshot({ creeps: [creep({ x: 11, energy: 2 })] }), // ne fait rien
      snapshot({ creeps: [creep({ x: 12, energy: 2, fatigue: 2 })] }), // bouge et se fatigue
      snapshot({ creeps: [creep({ x: 12, energy: 2 })] }), // bloqué par la fatigue
    ];
    expect(computeTrialResult(snapshots, ROAD_LENGTH).idleShare).toBe(1 / 5);
  });

  it("ne compte pas le premier tick d'un creep", () => {
    const snapshots: TickSnapshot[] = [
      snapshot({ creeps: [creep({})] }),
      snapshot({ creeps: [creep({}), creep({ id: "b" })] }),
    ];
    expect(computeTrialResult(snapshots, ROAD_LENGTH).idleShare).toBe(1);
  });
});
