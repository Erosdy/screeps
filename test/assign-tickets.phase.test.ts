import { describe, expect, it } from "vitest";
import { AssignTicketsPhase } from "../src/assignment/assign-tickets.phase";
import { AssignerService } from "../src/assignment/assigner.service";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";
import { FakeAssignmentRepository } from "./fake-assignment.repository";
import { FakeLogger } from "./fake-logger";

describe("AssignTicketsPhase", () => {
  it("répartit les tickets du board entre les creeps", () => {
    const ticket: Ticket = {
      id: "upgrade:ctrl:0",
      type: "upgrade",
      targetId: "ctrl" as Id<StructureController>, // id factice : cast sans risque dans un test
      priority: 1,
      roomName: "W1N1",
    };
    const board = new TicketBoard();
    board.replace([ticket]);
    const repository = new FakeAssignmentRepository(
      [
        {
          creepName: "Bob",
          ticketId: undefined,
          pos: { x: 1, y: 1, roomName: "W1N1" },
          energy: 0,
          energyCapacity: 50,
          working: false,
          sourceId: undefined,
        },
      ],
      { ctrl: { x: 5, y: 5, roomName: "W1N1" } },
    );

    new AssignTicketsPhase(
      board,
      new AssignerService(repository, { findAll: () => [] }, new FakeLogger()),
    ).run();

    expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
  });
});
