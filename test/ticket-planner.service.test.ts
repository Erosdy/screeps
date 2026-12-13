import { describe, expect, it } from "vitest";
import type { Need } from "../src/need/need";
import { TicketPlanner } from "../src/ticket/ticket-planner.service";

const spawnId = "spawn1" as Id<StructureSpawn>; // ids factices : cast sans risque dans un test
const controllerId = "ctrl1" as Id<StructureController>;

const fill = (missing: number): Need => ({ type: "fill", targetId: spawnId, roomName: "W1N1", missing });
const upgrade: Need = { type: "upgrade", targetId: controllerId, roomName: "W1N1" };

describe("TicketPlanner", () => {
  it("découpe un need fill en tickets de 50 énergie, arrondi au supérieur", () => {
    const tickets = new TicketPlanner().plan([fill(120)], 0);

    expect(tickets.map((ticket) => ticket.id)).toEqual(["fill:spawn1:0", "fill:spawn1:1", "fill:spawn1:2"]);
    expect(tickets[0]).toEqual({ id: "fill:spawn1:0", type: "fill", targetId: spawnId, priority: 3 });
  });

  it("donne un seul ticket fill à une extension qui manque de 50", () => {
    expect(new TicketPlanner().plan([fill(50)], 0)).toHaveLength(1);
  });

  it("crée autant de tickets upgrade que de creeps", () => {
    const tickets = new TicketPlanner().plan([upgrade], 2);

    expect(tickets).toEqual([
      { id: "upgrade:ctrl1:0", type: "upgrade", targetId: controllerId, priority: 1 },
      { id: "upgrade:ctrl1:1", type: "upgrade", targetId: controllerId, priority: 1 },
    ]);
  });

  it("ne crée aucun ticket upgrade sans creep", () => {
    expect(new TicketPlanner().plan([upgrade], 0)).toEqual([]);
  });

  it("garde les mêmes ids d'un tick à l'autre, et retire les plus grands index quand le besoin diminue", () => {
    const planner = new TicketPlanner();
    const before = planner.plan([fill(100)], 0).map((ticket) => ticket.id);
    const after = planner.plan([fill(50)], 0).map((ticket) => ticket.id);

    expect(before).toEqual(["fill:spawn1:0", "fill:spawn1:1"]);
    expect(after).toEqual(["fill:spawn1:0"]);
  });
});
