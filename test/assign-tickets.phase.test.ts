import { describe, expect, it } from "vitest";
import { AssignTicketsPhase } from "../src/assignment/assign-tickets.phase";
import { AssignerService } from "../src/assignment/assigner.service";
import { CreepCycleService } from "../src/creep/creep-cycle.service";
import { SourceService } from "../src/room/source.service";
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
  it("un creep qui finit son trajet reçoit un nouveau ticket dans le même tick", () => {
    const board = new TicketBoard();
    board.replace([fill]);
    const repository = new FakeCreepRepository([
      creepState("Bob", at(1, 1), { ticketId: "upgrade:ctrl:0", energy: 0, working: true }),
    ]);
    const log = new FakeLogger();
    const phase = new AssignTicketsPhase(
      board,
      new CreepCycleService(repository, new SourceService({ findAll: () => [] }), log),
      new AssignerService(repository, { findPosition: () => at(5, 5) }, log),
    );

    phase.run();

    expect(repository.tickets.get("Bob")).toBe("fill:ext:0");
  });
});
