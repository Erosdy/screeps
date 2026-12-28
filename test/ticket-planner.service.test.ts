import { describe, expect, it } from "vitest";
import type { Need } from "../src/need/need";
import type { Ticket } from "../src/ticket/ticket";
import { TicketPlanner } from "../src/ticket/ticket-planner.service";

// ids factices : cast sans risque dans un test
const fill: Need = {
  type: "fill",
  targetId: "ext1" as Id<StructureExtension>,
  roomName: "W1N1",
  missing: 50,
};
const upgrade: Need = {
  type: "upgrade",
  targetId: "ctrl1" as Id<StructureController>,
  roomName: "W1N1",
  ticksToDowngrade: 20000,
};
const spawn: Need = { type: "spawn", roomName: "W1N1", missing: 2 };
const build: Need = {
  type: "build",
  targetId: "site" as Id<ConstructionSite>,
  roomName: "W1N1",
  missing: 100,
};

const ticket = (id: Ticket["id"]): Ticket => ({
  id,
  type: "upgrade",
  targetId: "ctrl1" as Id<StructureController>,
  priority: 1,
  roomName: "W1N1",
});

describe("TicketPlanner", () => {
  it("confie chaque need au splitter de son type et concatène les tickets", () => {
    const planner = new TicketPlanner(
      { split: () => [ticket("fill:a:0")] },
      { split: () => [ticket("build:site:0")] },
      { split: (_need, context) => [ticket(`upgrade:creeps:${String(context.creepCount)}`)] },
      { split: () => [ticket("spawn:W1N1:0")] },
    );

    const tickets = planner.plan([upgrade, fill, build, spawn], { creepCount: 4 });

    expect(tickets.map((t) => t.id)).toEqual([
      "upgrade:creeps:4",
      "fill:a:0",
      "build:site:0",
      "spawn:W1N1:0",
    ]);
  });
});
