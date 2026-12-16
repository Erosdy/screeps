import { describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { HarvestSource } from "../src/room/harvest-source";
import type { SourceRepository } from "../src/room/source.repository";
import type { Ticket } from "../src/ticket/ticket";
import type { TicketId } from "../src/ticket/ticket-id";
import { FakeAssignmentRepository } from "./fake-assignment.repository";
import { FakeLogger } from "./fake-logger";

const at = (x: number, y: number, roomName = "W1N1"): Position => ({ x, y, roomName });

interface CreepState {
  readonly ticketId?: string;
  readonly energy?: number;
  readonly working?: boolean;
  readonly sourceId?: string;
}

/** Par défaut : un creep vide, sans ticket, qui récolte. */
const creep = (creepName: string, pos: Position, state: CreepState = {}): CreepAssignment => ({
  creepName,
  ticketId: state.ticketId,
  pos,
  energy: state.energy ?? 0,
  energyCapacity: 50,
  working: state.working ?? false,
  sourceId: state.sourceId,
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

const noSources: SourceRepository = { findAll: () => [] };

const run = (
  creeps: CreepAssignment[],
  tickets: Ticket[],
  log = new FakeLogger(),
  sources: SourceRepository = noSources,
): FakeAssignmentRepository => {
  const repository = new FakeAssignmentRepository(creeps, targets);
  new AssignerService(repository, sources, log).assign(tickets);
  return repository;
};

// ids factices : casts sans risque dans un test
const source = (id: string, pos: Position, slots: number): HarvestSource => ({
  id: id as Id<Source>,
  pos,
  slots,
});

describe("AssignerService", () => {
  describe("assignation", () => {
    it("donne un ticket à un creep vide : récolter fait partie du ticket", () => {
      const repository = run([creep("Bob", at(25, 24))], [upgrade(), fill("far")]);

      expect(repository.tickets.get("Bob")).toBe("fill:far:0");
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
      new AssignerService(repository, noSources, new FakeLogger()).assign([fill("near"), fill("far")]);

      expect(repository.tickets.get("Bob")).toBe("fill:far:0");
    });

    it("ne donne jamais le même ticket à deux creeps", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { ticketId: "fill:near:0" }), creep("Alice", at(10, 10))],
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

  describe("cycle récolter puis consommer", () => {
    it("passe en working quand le creep devient plein, et garde son ticket", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 50 })],
        [upgrade()],
      );

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("garde son ticket en consommant, même à moitié vide et même si un ticket plus prioritaire apparaît", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 30, working: true })],
        [upgrade(), fill("near")],
      );

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("garde son ticket en récoltant, à moitié plein", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 30 })],
        [upgrade()],
      );

      expect(repository.working.get("Bob")).toBe(false);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("en fin de trajet, libère le ticket et en prend un nouveau, réévalué selon les priorités", () => {
      const log = new FakeLogger();
      const repository = run(
        [creep("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 0, working: true })],
        [upgrade(), fill("near")],
        log,
      );

      expect(repository.working.get("Bob")).toBe(false);
      expect(repository.tickets.get("Bob")).toBe("fill:near:0");
      expect(log.events[0]).toEqual({
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Bob", ticketId: "upgrade:ctrl:0", reason: "done" },
      });
    });

    it("libère un ticket qui a disparu et en donne un autre au creep, qui garde son énergie", () => {
      const log = new FakeLogger();
      const repository = run(
        [creep("Alice", at(10, 10), { ticketId: "fill:near:1", energy: 30, working: true })],
        [fill("near", 0)],
        log,
      );

      expect(repository.tickets.get("Alice")).toBe("fill:near:0");
      expect(repository.working.get("Alice")).toBe(true);
      expect(log.events[0]).toEqual({
        level: "debug",
        event: "ticket.released",
        fields: { creep: "Alice", ticketId: "fill:near:1", reason: "gone" },
      });
    });
  });

  describe("réservation des places aux sources", () => {
    const sources: SourceRepository = {
      findAll: () => [source("close", at(12, 10), 1), source("away", at(30, 10), 2)],
    };

    it("réserve la source la plus proche pour un creep qui récolte", () => {
      const repository = run([creep("Bob", at(10, 10))], [], new FakeLogger(), sources);

      expect(repository.sources.get("Bob")).toBe("close");
    });

    it("passe à la source suivante quand la plus proche n'a plus de place", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { sourceId: "close" }), creep("Alice", at(10, 10))],
        [],
        new FakeLogger(),
        sources,
      );

      expect(repository.sources.get("Bob")).toBe("close");
      expect(repository.sources.get("Alice")).toBe("away");
    });

    it("prend la plus proche quand toutes les places sont prises, et attend son tour", () => {
      const repository = run(
        [
          creep("Bob", at(10, 10), { sourceId: "close" }),
          creep("Alice", at(10, 10), { sourceId: "away" }),
          creep("Carol", at(10, 10), { sourceId: "away" }),
          creep("Dave", at(10, 10)),
        ],
        [],
        new FakeLogger(),
        sources,
      );

      expect(repository.sources.get("Dave")).toBe("close");
    });

    it("rend sa place en passant working", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { sourceId: "close", energy: 50 })],
        [],
        new FakeLogger(),
        sources,
      );

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.sources.get("Bob")).toBeUndefined();
    });

    it("ne réserve rien pour un creep qui consomme", () => {
      const repository = run(
        [creep("Bob", at(10, 10), { energy: 30, working: true })],
        [],
        new FakeLogger(),
        sources,
      );

      expect(repository.sources.get("Bob")).toBeUndefined();
    });

    it("réserve à nouveau si sa source a disparu", () => {
      const repository = run([creep("Bob", at(10, 10), { sourceId: "gone" })], [], new FakeLogger(), sources);

      expect(repository.sources.get("Bob")).toBe("close");
    });
  });
});
