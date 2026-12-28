import { describe, expect, it } from "vitest";
import { TicketStatsService } from "../src/metrics/ticket-stats.service";
import type { Ticket } from "../src/ticket/ticket";
import { TicketBoard } from "../src/ticket/ticket-board";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { buildTicket, spawnTicket } from "./ticket.fixture";

const build = (index: number): Ticket => buildTicket({ id: `build:site:${String(index)}`, roomName: "W1N1" });
const spawn: Ticket = spawnTicket({ id: "spawn:W2N1:0", roomName: "W2N1" });

describe("TicketStatsService", () => {
  it("compte les tickets par room et par type, et ceux qu'un creep tient", () => {
    const board = new TicketBoard();
    board.replace([build(0), build(1), build(2), spawn]);
    const creeps = new FakeCreepRepository([creepState("Bob", at(1, 1), { ticketId: "build:site:1" })]);

    expect(new TicketStatsService(board, creeps).countByRoom()).toEqual({
      W1N1: { build: { total: 3, assigned: 1 } },
      W2N1: { spawn: { total: 1, assigned: 0 } },
    });
  });
});
