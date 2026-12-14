import { describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { Ticket } from "../src/ticket/ticket";
import type { TicketId } from "../src/ticket/ticket-id";
import { FakeAssignmentRepository } from "./fake-assignment.repository";
import { FakeLogger } from "./fake-logger";

const at = (x: number, y: number, roomName = "W1N1"): Position => ({ x, y, roomName });

/** Un creep plein par défaut : prêt à prendre un ticket. */
const creep = (creepName: string, pos: Position, ticketId?: string, energy = 50): CreepAssignment => ({
  creepName,
  ticketId,
  pos,
  energy,
  energyCapacity: 50,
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

const run = (
  creeps: CreepAssignment[],
  tickets: Ticket[],
  log = new FakeLogger(),
): FakeAssignmentRepository => {
  const repository = new FakeAssignmentRepository(creeps, targets);
  new AssignerService(repository, log).assign(tickets);
  return repository;
};

describe("AssignerService", () => {
  it("donne le ticket de plus haute priorité à un creep plein", () => {
    const repository = run([creep("Bob", at(25, 24))], [upgrade(), fill("far")]);

    expect(repository.tickets.get("Bob")).toBe("fill:far:0");
  });

  it("ne donne pas de ticket à un creep qui n'est pas plein : il récolte", () => {
    const repository = run([creep("Bob", at(10, 10), undefined, 20)], [fill("near")]);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("départage deux tickets de même priorité par la distance", () => {
    const repository = run([creep("Bob", at(10, 10))], [fill("far"), fill("near")]);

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

  it("n'interrompt pas un creep en route, même si un ticket plus prioritaire apparaît", () => {
    const repository = run([creep("Bob", at(10, 10), "upgrade:ctrl:0", 30)], [upgrade(), fill("near")]);

    expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
  });

  it("libère le ticket d'un creep redevenu vide, même si le ticket existe encore", () => {
    const log = new FakeLogger();
    const repository = run([creep("Bob", at(10, 10), "upgrade:ctrl:0", 0)], [upgrade()], log);

    expect(repository.tickets.get("Bob")).toBeUndefined();
    expect(log.events).toEqual([
      {
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Bob", ticketId: "upgrade:ctrl:0", reason: "done" },
      },
    ]);
  });

  it("libère le ticket qui a disparu", () => {
    const log = new FakeLogger();
    const repository = run([creep("Alice", at(10, 10), "fill:near:1", 30)], [fill("near", 0)], log);

    expect(repository.tickets.get("Alice")).toBeUndefined();
    expect(log.events).toEqual([
      {
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Alice", ticketId: "fill:near:1", reason: "gone" },
      },
    ]);
  });

  it("ne donne jamais le même ticket à deux creeps", () => {
    const repository = run(
      [creep("Bob", at(10, 10), "fill:near:0"), creep("Alice", at(10, 10))],
      [fill("near", 0), upgrade()],
    );

    expect(repository.tickets.get("Bob")).toBe("fill:near:0");
    expect(repository.tickets.get("Alice")).toBe("upgrade:ctrl:0");
  });

  it("laisse un creep sans ticket quand il n'y en a plus de libre", () => {
    const repository = run([creep("Bob", at(10, 10))], []);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("ignore un ticket dont la cible n'est plus visible", () => {
    const repository = run([creep("Bob", at(10, 10))], [fill("gone")]);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("logge l'assignation en debug, avec la distance à la cible", () => {
    const log = new FakeLogger();
    run([creep("Alice", at(10, 10))], [fill("near")], log);

    expect(log.events).toEqual([
      {
        level: "debug",
        event: "ticket.assigned",
        fields: { creep: "Alice", ticketId: "fill:near:0", range: 1 },
      },
    ]);
  });
});
