import { describe, expect, it } from "vitest";
import { workerBodyFor } from "../src/spawn/worker-body";
import { spawnState } from "./spawn-state.fixture";

describe("workerBodyFor", () => {
  it("répète WORK, CARRY, MOVE autant que la capacité de la room le permet", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 100, energyCapacity: 550 }),
      ticket: undefined,
      roomCreepCount: 3,
    });

    expect(body).toEqual({
      parts: ["work", "carry", "move", "work", "carry", "move"],
      cost: 400,
      budget: "capacity",
    });
  });

  it("à zéro creep, se contente de l'énergie disponible pour redémarrer", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 250, energyCapacity: 550 }),
      ticket: undefined,
      roomCreepCount: 0,
    });

    expect(body.cost).toBe(200);
    expect(body.budget).toBe("recovery");
  });

  it("plafonne à 48 parts", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyCapacity: 12_900 }),
      ticket: undefined,
      roomCreepCount: 3,
    });

    expect(body.parts).toHaveLength(48);
  });

  it("corps vide si l'énergie ne couvre pas un motif", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 150 }),
      ticket: undefined,
      roomCreepCount: 0,
    });

    expect(body).toEqual({ parts: [], cost: 0, budget: "recovery" });
  });
});
