import { describe, expect, it } from "vitest";
import { AssignTicketsPhase } from "../src/assignment/assign-tickets.phase";
import { AssignerService } from "../src/assignment/assigner.service";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

// id factice : cast sans risque dans un test
const fill: Ticket = {
  id: "fill:ext:0",
  type: "fill",
  targetId: "ext" as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
};

describe("AssignTicketsPhase", () => {
  it("assigne les tickets du tableau aux creeps sans ticket", () => {
    const board = new TicketBoard();
    board.replace([fill]);
    const repository = new FakeCreepRepository([creepState("Bob", at(1, 1))]);
    const phase = new AssignTicketsPhase(
      board,
      new AssignerService(repository, { findPosition: () => at(5, 5) }, new FakeLogger()),
    );

    phase.run();

    expect(repository.tickets.get("Bob")).toBe("fill:ext:0");
  });
});
