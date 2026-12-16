import { describe, expect, it } from "vitest";
import { CreepCycleService } from "../src/creep/creep-cycle.service";
import type { CreepState } from "../src/creep/creep-state";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

// ids factices : casts sans risque dans un test
const close: HarvestSource = { id: "close" as Id<Source>, pos: at(12, 10), slots: 1 };
const away: HarvestSource = { id: "away" as Id<Source>, pos: at(30, 10), slots: 2 };

const advance = (creeps: CreepState[], log = new FakeLogger()): FakeCreepRepository => {
  const repository = new FakeCreepRepository(creeps);
  new CreepCycleService(repository, new SourceService({ findAll: () => [close, away] }), log).advance();
  return repository;
};

describe("CreepCycleService", () => {
  describe("bascule de working", () => {
    it("passe en working quand le creep devient plein, et garde son ticket", () => {
      const repository = advance([creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 50 })]);

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("reste en working à moitié vide, et ne touche pas au ticket", () => {
      const repository = advance([
        creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 30, working: true }),
      ]);

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("reste à récolter à moitié plein", () => {
      const repository = advance([creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 30 })]);

      expect(repository.working.get("Bob")).toBe(false);
      expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    });

    it("en fin de trajet, repasse à faux et libère le ticket", () => {
      const log = new FakeLogger();
      const repository = advance(
        [creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", energy: 0, working: true })],
        log,
      );

      expect(repository.working.get("Bob")).toBe(false);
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

  describe("réservation des places aux sources", () => {
    it("réserve la source la plus proche pour un creep qui récolte", () => {
      const repository = advance([creepState("Bob", at(10, 10))]);

      expect(repository.sources.get("Bob")).toBe("close");
    });

    it("compte les places déjà réservées par les autres creeps", () => {
      const repository = advance([
        creepState("Bob", at(10, 10), { sourceId: "close" }),
        creepState("Alice", at(10, 10)),
      ]);

      expect(repository.sources.get("Bob")).toBe("close");
      expect(repository.sources.get("Alice")).toBe("away");
    });

    it("rend sa place en passant working", () => {
      const repository = advance([creepState("Bob", at(10, 10), { sourceId: "close", energy: 50 })]);

      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.sources.get("Bob")).toBeUndefined();
    });

    it("ne réserve rien pour un creep qui consomme", () => {
      const repository = advance([creepState("Bob", at(10, 10), { energy: 30, working: true })]);

      expect(repository.sources.get("Bob")).toBeUndefined();
    });

    it("réserve à nouveau si sa source a disparu", () => {
      const repository = advance([creepState("Bob", at(10, 10), { sourceId: "gone" })]);

      expect(repository.sources.get("Bob")).toBe("close");
    });
  });
});
