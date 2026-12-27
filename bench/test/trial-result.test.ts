import { describe, expect, it } from "vitest";
import type { CreepSnapshot, TickSnapshot } from "../src/trial-result.ts";
import { computeTrialResult, isGoalReached } from "../src/trial-result.ts";

const snapshot = (values: Partial<TickSnapshot>): TickSnapshot => ({
  tick: 1,
  rcl: 1,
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
  it("demande le RCL 2", () => {
    expect(isGoalReached(snapshot({ rcl: 1 }))).toBe(false);
    expect(isGoalReached(snapshot({ rcl: 2 }))).toBe(true);
  });
});

describe("computeTrialResult", () => {
  it("retient le premier tick au RCL 2", () => {
    const snapshots: TickSnapshot[] = [
      snapshot({ tick: 1, rcl: 1 }),
      snapshot({ tick: 2, rcl: 2 }),
      snapshot({ tick: 3, rcl: 2 }),
    ];
    expect(computeTrialResult(snapshots).goalTick).toBe(2);
  });

  it("laisse l'arrivée absente si le RCL 2 n'est pas atteint", () => {
    expect(computeTrialResult([snapshot({ rcl: 1 })])).toEqual({ goalTick: undefined, idleShare: 0 });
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
    expect(computeTrialResult(snapshots).idleShare).toBe(1 / 5);
  });

  it("ne compte pas le premier tick d'un creep", () => {
    const snapshots: TickSnapshot[] = [
      snapshot({ creeps: [creep({})] }),
      snapshot({ creeps: [creep({}), creep({ id: "b" })] }),
    ];
    expect(computeTrialResult(snapshots).idleShare).toBe(1);
  });
});
