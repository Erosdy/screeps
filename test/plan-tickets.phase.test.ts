import { describe, expect, it } from "vitest";
import type { Need } from "../src/need/need";
import { PlanTicketsPhase } from "../src/ticket/plan-tickets.phase";
import { TicketBoard } from "../src/ticket/ticket-board";
import { TicketPlanner } from "../src/ticket/ticket-planner.service";

// ids factices : cast sans risque dans un test
const fill: Need = {
  type: "fill",
  targetId: "ext1" as Id<StructureExtension>,
  roomName: "W1N1",
  missing: 50,
};
const upgrade: Need = { type: "upgrade", targetId: "ctrl1" as Id<StructureController>, roomName: "W1N1" };

describe("PlanTicketsPhase", () => {
  it("range dans le board les tickets tirés des needs de toutes les sources", () => {
    const board = new TicketBoard();
    const phase = new PlanTicketsPhase(
      [{ collect: () => [fill] }, { collect: () => [upgrade] }],
      new TicketPlanner(),
      { purgeDead: () => [], count: () => 1 },
      board,
    );

    phase.run();

    expect(board.all().map((ticket) => ticket.id)).toEqual(["fill:ext1:0", "upgrade:ctrl1:0"]);
  });

  it("remplace les tickets du tick précédent", () => {
    const board = new TicketBoard();
    let needs: Need[] = [fill];
    const phase = new PlanTicketsPhase(
      [{ collect: () => needs }],
      new TicketPlanner(),
      { purgeDead: () => [], count: () => 0 },
      board,
    );

    phase.run();
    needs = [];
    phase.run();

    expect(board.all()).toEqual([]);
  });
});
