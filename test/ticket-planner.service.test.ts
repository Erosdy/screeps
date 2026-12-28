import { describe, expect, it } from "vitest";
import { TicketPlanner } from "../src/ticket/ticket-planner.service";
import { buildNeed, fillNeed, spawnNeed, upgradeNeed } from "./need.fixture";
import { buildTicket, fillTicket, spawnTicket, upgradeTicket } from "./ticket.fixture";

describe("TicketPlanner", () => {
  it("confie chaque need au splitter de son type et concatène les tickets", () => {
    const planner = new TicketPlanner(
      { split: () => [fillTicket({ id: "fill:a:0" })] },
      { split: () => [buildTicket({ id: "build:site:0" })] },
      { split: (_need, context) => [upgradeTicket({ id: `upgrade:creeps:${String(context.creepCount)}` })] },
      { split: () => [spawnTicket({ id: "spawn:W1N1:0" })] },
    );

    const tickets = planner.plan([upgradeNeed(), fillNeed(), buildNeed(), spawnNeed()], { creepCount: 4 });

    expect(tickets.map((ticket) => ticket.id)).toEqual([
      "upgrade:creeps:4",
      "fill:a:0",
      "build:site:0",
      "spawn:W1N1:0",
    ]);
  });
});
