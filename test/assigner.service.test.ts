import { describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import type { CreepState } from "../src/creep/creep-state";
import type { Position } from "../src/map/position";
import type { CreepTicket } from "../src/ticket/ticket";
import type { TicketId } from "../src/ticket/ticket-id";
import type { TicketTargetRepository } from "../src/ticket/ticket-target.repository";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

// ids factices : casts sans risque dans un test
const fill = (target: string, index = 0): CreepTicket => ({
  id: `fill:${target}:${String(index)}` as TicketId,
  type: "fill",
  targetId: target as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
});
const upgrade = (index = 0): CreepTicket => ({
  id: `upgrade:ctrl:${String(index)}` as TicketId,
  type: "upgrade",
  targetId: "ctrl" as Id<StructureController>,
  priority: 1,
  roomName: "W1N1",
});

const targetsAt = (positions: Readonly<Record<string, Position>>): TicketTargetRepository => ({
  findPosition: (targetId) => positions[targetId],
});
const targets = targetsAt({ near: at(11, 10), far: at(40, 40), ctrl: at(25, 25) });

const assign = (
  creeps: CreepState[],
  tickets: CreepTicket[],
  log = new FakeLogger(),
  targetRepository = targets,
): FakeCreepRepository => {
  const repository = new FakeCreepRepository(creeps);
  new AssignerService(repository, targetRepository, log).assign(tickets);
  return repository;
};

describe("AssignerService", () => {
  it("donne le ticket de plus haute priorité à un creep sans ticket, même vide", () => {
    const repository = assign([creepState("Bob", at(25, 24))], [upgrade(), fill("far")]);

    expect(repository.tickets.get("Bob")).toBe("fill:far:0");
  });

  it("départage deux tickets de même priorité par la distance", () => {
    const repository = assign([creepState("Bob", at(10, 10))], [fill("far"), fill("near")]);

    expect(repository.tickets.get("Bob")).toBe("fill:near:0");
  });

  it("préfère une cible de la même room à une cible d'une autre room", () => {
    const otherRoom = targetsAt({ near: at(1, 1, "W2N1"), far: at(40, 40) });
    const repository = assign(
      [creepState("Bob", at(0, 0))],
      [fill("near"), fill("far")],
      new FakeLogger(),
      otherRoom,
    );

    expect(repository.tickets.get("Bob")).toBe("fill:far:0");
  });

  it("n'interrompt pas un creep en route, même si un ticket plus prioritaire apparaît", () => {
    const repository = assign(
      [creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 30, working: true })],
      [upgrade(), fill("near")],
    );

    expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
  });

  it("libère un ticket qui a disparu et en donne un autre au creep", () => {
    const log = new FakeLogger();
    const repository = assign(
      [creepState("Alice", at(10, 10), { ticketId: "fill:near:1", energy: 30, working: true })],
      [fill("near", 0)],
      log,
    );

    expect(repository.tickets.get("Alice")).toBe("fill:near:0");
    expect(log.events).toEqual([
      {
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Alice", ticketId: "fill:near:1", reason: "gone" },
      },
      {
        level: "debug",
        event: "ticket.assigned",
        fields: { creep: "Alice", ticketId: "fill:near:0", priority: 3, range: 1 },
      },
    ]);
  });

  it("ne donne jamais le même ticket à deux creeps", () => {
    const repository = assign(
      [creepState("Bob", at(10, 10), { ticketId: "fill:near:0" }), creepState("Alice", at(10, 10))],
      [fill("near", 0), upgrade()],
    );

    expect(repository.tickets.get("Bob")).toBe("fill:near:0");
    expect(repository.tickets.get("Alice")).toBe("upgrade:ctrl:0");
  });

  it("laisse un creep sans ticket quand il n'y en a plus de libre", () => {
    const repository = assign([creepState("Bob", at(10, 10))], []);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("ignore un ticket dont la cible n'est plus visible", () => {
    const repository = assign([creepState("Bob", at(10, 10))], [fill("gone")]);

    expect(repository.tickets.get("Bob")).toBeUndefined();
  });

  it("finishTrip libère le ticket en fin de trajet", () => {
    const repository = new FakeCreepRepository([
      creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0" }),
    ]);
    const log = new FakeLogger();

    new AssignerService(repository, targets, log).finishTrip("Bob", "upgrade:ctrl:0");

    expect(repository.tickets.get("Bob")).toBeUndefined();
    expect(log.events).toEqual([
      {
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Bob", ticketId: "upgrade:ctrl:0", reason: "done" },
      },
    ]);
  });
});
