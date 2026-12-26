import { beforeEach, describe, expect, it } from "vitest";
import { ActionCounter } from "../src/metrics/action-counter";
import type { SpawnContext } from "../src/spawn/spawn-context";
import { buildSpawnTree } from "../src/spawn/spawn-tree";
import { FakeLogger } from "./fake-logger";
import { FakeSpawnActionsAdapter } from "./fake-spawn-actions.adapter";
import { stubScreepsReturnCodes } from "./screeps-return-codes";
import { spawnState, spawnTicket } from "./spawn-state.fixture";
import { SpawnConfig } from "../src/spawn/spawn-config";

const run = (
  context: SpawnContext,
  actions = new FakeSpawnActionsAdapter(),
): { actions: FakeSpawnActionsAdapter; log: FakeLogger } => {
  const log = new FakeLogger();
  buildSpawnTree(actions, log, new ActionCounter(), () => 1234).tick(context);
  return { actions, log };
};

describe("arbre du spawn", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
  });

  it("avec un ticket et l'énergie, fabrique un creep et le logge", () => {
    const { actions, log } = run({
      spawn: spawnState("Spawn1"),
      ticket: spawnTicket("W1N1"),
      roomCreepCount: 2,
      spawnSettings: SpawnConfig,
    });

    expect(actions.calls).toEqual(["Spawn1 spawn Spawn1-1234 work,carry,move"]);
    expect(log.events).toEqual([
      {
        level: "info",
        event: "creep.spawned",
        fields: {
          creep: "Spawn1-1234",
          spawn: "Spawn1",
          ticketId: "spawn:W1N1:0",
          parts: 3,
          cost: 200,
          budget: "capacity",
        },
      },
    ]);
  });

  it("sans ticket, ne fait rien", () => {
    expect(
      run({ spawn: spawnState("Spawn1"), ticket: undefined, roomCreepCount: 2, spawnSettings: SpawnConfig })
        .actions.calls,
    ).toEqual([]);
  });

  it("attend que la room ait l'énergie du plus gros creep possible", () => {
    const spawn = spawnState("Spawn1", { energyAvailable: 300, energyCapacity: 550 });

    expect(
      run({ spawn, ticket: spawnTicket("W1N1"), roomCreepCount: 2, spawnSettings: SpawnConfig }).actions
        .calls,
    ).toEqual([]);
  });

  it("à zéro creep, redémarre avec l'énergie disponible", () => {
    const spawn = spawnState("Spawn1", { energyAvailable: 300, energyCapacity: 550 });

    expect(
      run({ spawn, ticket: spawnTicket("W1N1"), roomCreepCount: 0, spawnSettings: SpawnConfig }).actions
        .calls,
    ).toHaveLength(1);
  });

  it("logge en warn un spawn refusé par le jeu", () => {
    const { log } = run(
      {
        spawn: spawnState("Spawn1"),
        ticket: spawnTicket("W1N1"),
        roomCreepCount: 2,
        spawnSettings: SpawnConfig,
      },
      new FakeSpawnActionsAdapter(-3),
    );

    expect(log.events).toEqual([
      {
        level: "warn",
        event: "spawn.failed",
        fields: { spawn: "Spawn1", ticketId: "spawn:W1N1:0", code: -3 },
      },
    ]);
  });
});
