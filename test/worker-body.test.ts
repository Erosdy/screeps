import { describe, expect, it } from "vitest";
import { workerBodyFor } from "../src/spawn/worker-body";
import { spawnState } from "./spawn-state.fixture";
import { SpawnConfig } from "../src/spawn/spawn-config";

describe("workerBodyFor", () => {
  it("répète WORK, CARRY, MOVE autant que la capacité de la room le permet", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 100, energyCapacity: 550 }),
      ticket: undefined,
      roomCreepCount: 3,
      spawnSettings: SpawnConfig,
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
      spawnSettings: SpawnConfig,
    });

    expect(body.cost).toBe(200);
    expect(body.budget).toBe("recovery");
  });

  it("plafonne à 48 parts", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyCapacity: 12_900 }),
      ticket: undefined,
      roomCreepCount: 3,
      spawnSettings: SpawnConfig,
    });

    expect(body.parts).toHaveLength(48);
  });

  it("corps vide si l'énergie ne couvre pas un motif", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 150 }),
      ticket: undefined,
      roomCreepCount: 0,
      spawnSettings: SpawnConfig,
    });

    expect(body).toEqual({ parts: [], cost: 0, budget: "recovery" });
  });

  it("suit le motif des réglages, sans dépasser 50 parts", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 10_000, energyCapacity: 10_000 }),
      ticket: undefined,
      roomCreepCount: 3,
      spawnSettings: { ...SpawnConfig, workerPattern: ["work", "carry", "move", "move"], maxPatterns: 20 },
    });

    expect(body.parts).toHaveLength(48);
    expect(body.cost).toBe(12 * 250);
  });

  it("spawn avec l'énergie disponible sous le seuil de recovery des réglages", () => {
    const body = workerBodyFor({
      spawn: spawnState("A", { energyAvailable: 250, energyCapacity: 550 }),
      ticket: undefined,
      roomCreepCount: 2,
      spawnSettings: { ...SpawnConfig, recoveryBelowCreeps: 3 },
    });

    expect(body.budget).toBe("recovery");
    expect(body.cost).toBe(200);
  });
});
