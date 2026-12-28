import { describe, expect, it } from "vitest";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";
import { fillTicket, spawnTicket } from "./ticket.fixture";

const fill: Ticket = fillTicket();
const spawn: Ticket = spawnTicket();

describe("TicketBoard", () => {
  it("sépare les tickets des creeps de ceux des spawns", () => {
    const board = new TicketBoard();
    board.replace([fill, spawn]);

    expect(board.creepTickets()).toEqual([fill]);
    expect(board.spawnTickets()).toEqual([spawn]);
  });
});
