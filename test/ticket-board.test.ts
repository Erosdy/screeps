import { describe, expect, it } from "vitest";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";

// id factice : cast sans risque dans un test
const fill: Ticket = {
  id: "fill:ext:0",
  type: "fill",
  targetId: "ext" as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
};
const spawn: Ticket = { id: "spawn:W1N1:0", type: "spawn", priority: 4, roomName: "W1N1" };

describe("TicketBoard", () => {
  it("sépare les tickets des creeps de ceux des spawns", () => {
    const board = new TicketBoard();
    board.replace([fill, spawn]);

    expect(board.creepTickets()).toEqual([fill]);
    expect(board.spawnTickets()).toEqual([spawn]);
  });
});
