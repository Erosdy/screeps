import { describe, expect, it } from "vitest";
import type { BehaviourNode } from "../src/behaviour/behaviour-node";
import { NodeStatus } from "../src/behaviour/node-status";
import { RunSpawnsPhase } from "../src/spawn/run-spawns.phase";
import { SpawnAssignerService } from "../src/spawn/spawn-assigner.service";
import type { SpawnContext } from "../src/spawn/spawn-context";
import { TicketBoard } from "../src/ticket/ticket-board";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { spawnState } from "./spawn-state.fixture";
import { spawnTicket } from "./ticket.fixture";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";
import { SpawnConfig } from "../src/spawn/spawn-config";

/** Arbre qui note les contextes reçus. */
class RecordingTree implements BehaviourNode<SpawnContext> {
  readonly contexts: SpawnContext[] = [];

  tick(context: SpawnContext): NodeStatus {
    this.contexts.push(context);
    return NodeStatus.Success;
  }
}

describe("RunSpawnsPhase", () => {
  it("évalue l'arbre de chaque spawn libre avec son ticket et les creeps de sa room", () => {
    const board = new TicketBoard();
    board.replace([spawnTicket({ roomName: "W1N1" })]);
    const assigner = new SpawnAssignerService({ findFree: () => [spawnState("Spawn1")], count: () => 1 });
    const creeps = new FakeCreepRepository([creepState("Bob", at(1, 1)), creepState("Alice", at(2, 2))]);
    const tree = new RecordingTree();

    new RunSpawnsPhase(board, assigner, creeps, tree, new FakeSpawnSettingsRepository()).run();

    expect(tree.contexts).toEqual([
      {
        spawn: spawnState("Spawn1"),
        ticket: spawnTicket({ roomName: "W1N1" }),
        roomCreepCount: 2,
        spawnSettings: SpawnConfig,
      },
    ]);
  });
});
