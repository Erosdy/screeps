import { describe, expect, it } from "vitest";
import type { BehaviourNode } from "../src/behaviour/behaviour-node";
import { NodeStatus } from "../src/behaviour/node-status";
import type { CreepContext } from "../src/creep/creep-context";
import { RunCreepsPhase } from "../src/creep/run-creeps.phase";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";

// id factice : cast sans risque dans un test
const fill: Ticket = {
  id: "fill:ext:0",
  type: "fill",
  targetId: "ext" as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
};

/** Arbre qui note les contextes reçus. */
class RecordingTree implements BehaviourNode<CreepContext> {
  readonly contexts: CreepContext[] = [];

  tick(context: CreepContext): NodeStatus {
    this.contexts.push(context);
    return NodeStatus.Success;
  }
}

describe("RunCreepsPhase", () => {
  it("évalue l'arbre de chaque creep avec son ticket et la position de sa cible", () => {
    const board = new TicketBoard();
    board.replace([fill]);
    const creeps = new FakeCreepRepository([
      creepState("Bob", at(1, 1), { ticketId: fill.id, energy: 50, working: true }),
      creepState("Alice", at(2, 2), { ticketId: "upgrade:gone:0" }),
    ]);
    const tree = new RecordingTree();

    new RunCreepsPhase(board, creeps, { findPosition: () => at(5, 5) }, tree).run();

    expect(
      tree.contexts.map((context) => [context.creep.creepName, context.ticket?.id, context.target]),
    ).toEqual([
      ["Bob", "fill:ext:0", at(5, 5)],
      ["Alice", undefined, undefined],
    ]);
    expect(tree.contexts[0]?.working).toBe(true);
  });
});
