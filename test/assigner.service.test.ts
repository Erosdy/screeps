import { describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { Ticket } from "../src/ticket/ticket";
import type { TicketId } from "../src/ticket/ticket-id";
import { FakeAssignmentRepository } from "./fake-assignment.repository";
import { FakeLogger } from "./fake-logger";

const at = (x: number, y: number, roomName = "W1N1"): Position => ({ x, y, roomName });

const creep = (creepName: string, pos: Position, ticketId?: string): CreepAssignment => ({
  creepName,
  ticketId,
  pos,
});

// ids factices : casts sans risque dans un test
const fill = (target: string, index = 0): Ticket => ({
  id: `fill:${target}:${String(index)}` as TicketId,
  type: "fill",
  targetId: target as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
});
const upgrade = (index = 0): Ticket => ({
  id: `upgrade:ctrl:${String(index)}` as TicketId,
  type: "upgrade",
  targetId: "ctrl" as Id<StructureController>,
  priority: 1,
  roomName: "W1N1",
});

const targets = { near: at(11, 10), far: at(40, 40), ctrl: at(25, 25) };

describe("AssignerService", () => {
  it("donne le ticket de plus haute priorité à un creep libre", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(25, 24))], targets);

    new AssignerService(repository, new FakeLogger()).assign([upgrade(), fill("far")]);

    expect(repository.tickets.get("Bob")).toBe("fill:far:0");
  });

  it("départage deux tickets de même priorité par la distance", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(10, 10))], targets);

    new AssignerService(repository, new FakeLogger()).assign([fill("far"), fill("near")]);

    expect(repository.tickets.get("Bob")).toBe("fill:near:0");
  });

  it("préfère une cible de la même room à une cible d'une autre room", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(0, 0))], {
      ...targets,
      near: at(1, 1, "W2N1"),
    });

    new AssignerService(repository, new FakeLogger()).assign([fill("near"), fill("far")]);

    expect(repository.tickets.get("Bob")).toBe("fill:far:0");
  });

  it("laisse un creep sur son ticket tant qu'il existe, même si un meilleur apparaît", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(10, 10), "upgrade:ctrl:0")], targets);

    new AssignerService(repository, new FakeLogger()).assign([upgrade(), fill("near")]);

    expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
  });

  it("libère un creep dont le ticket a disparu et lui en donne un autre", () => {
    const repository = new FakeAssignmentRepository([creep("Alice", at(10, 10), "fill:near:1")], targets);

    new AssignerService(repository, new FakeLogger()).assign([fill("near", 0)]);

    expect(repository.tickets.get("Alice")).toBe("fill:near:0");
  });

  it("ne donne jamais le même ticket à deux creeps", () => {
    const repository = new FakeAssignmentRepository(
      [creep("Bob", at(10, 10), "fill:near:0"), creep("Alice", at(10, 10))],
      targets,
    );

    new AssignerService(repository, new FakeLogger()).assign([fill("near", 0), upgrade()]);

    expect(repository.tickets.get("Bob")).toBe("fill:near:0");
    expect(repository.tickets.get("Alice")).toBe("upgrade:ctrl:0");
  });

  it("laisse un creep sans ticket quand il n'y en a plus de libre", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(10, 10), "fill:near:0")], targets);

    new AssignerService(repository, new FakeLogger()).assign([]);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("ignore un ticket dont la cible n'est plus visible", () => {
    const repository = new FakeAssignmentRepository([creep("Bob", at(10, 10))], targets);

    new AssignerService(repository, new FakeLogger()).assign([fill("gone")]);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("logge en debug la libération puis la nouvelle assignation, avec la distance", () => {
    const repository = new FakeAssignmentRepository([creep("Alice", at(10, 10), "fill:near:1")], targets);
    const log = new FakeLogger();

    new AssignerService(repository, log).assign([fill("near", 0)]);

    expect(log.events).toEqual([
      { level: "debug", event: "ticket.released", fields: { creep: "Alice", ticketId: "fill:near:1" } },
      {
        level: "debug",
        event: "ticket.assigned",
        fields: { creep: "Alice", ticketId: "fill:near:0", range: 1 },
      },
    ]);
  });
});
