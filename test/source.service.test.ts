import { describe, expect, it } from "vitest";
import type { CreepState } from "../src/creep/creep-state";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

// ids factices : casts sans risque dans un test
const close: HarvestSource = { id: "close" as Id<Source>, pos: at(12, 10), slots: 1 };
const away: HarvestSource = { id: "away" as Id<Source>, pos: at(30, 10), slots: 2 };

const serviceWith = (
  creeps: CreepState[],
  harvestSources: HarvestSource[] = [close, away],
): { service: SourceService; repository: FakeCreepRepository; log: FakeLogger } => {
  const repository = new FakeCreepRepository(creeps);
  const log = new FakeLogger();
  const service = new SourceService({ findAll: () => harvestSources }, repository, log);
  return { service, repository, log };
};

describe("SourceService", () => {
  describe("reserveFreeSource", () => {
    it("réserve la source la plus proche qui a une place libre, et le logge", () => {
      const { service, repository, log } = serviceWith([creepState("Bob", at(10, 10))]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("close");
      expect(repository.sources.get("Bob")).toBe("close");
      expect(log.events).toEqual([
        {
          level: "debug",
          event: "source.reserved",
          fields: { creep: "Bob", sourceId: "close", freeSlots: 1 },
        },
      ]);
    });

    it("passe à la suivante quand les autres creeps ont pris la plus proche", () => {
      const { service } = serviceWith([
        creepState("Alice", at(10, 10), { sourceId: "close" }),
        creepState("Bob", at(10, 10)),
      ]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("away");
    });

    it("ne compte pas la réservation du creep qui demande", () => {
      const { service } = serviceWith([creepState("Bob", at(10, 10), { sourceId: "close" })]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("close");
    });

    it("prend la plus proche quand toutes sont pleines : le creep fait la queue", () => {
      const { service, log } = serviceWith([
        creepState("Alice", at(10, 10), { sourceId: "close" }),
        creepState("Carol", at(10, 10), { sourceId: "away" }),
        creepState("Dave", at(10, 10), { sourceId: "away" }),
        creepState("Bob", at(10, 10)),
      ]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("close");
      expect(log.events[0]?.fields).toEqual({ creep: "Bob", sourceId: "close", freeSlots: 0 });
    });

    it("ne réserve rien sans source", () => {
      const { service, repository } = serviceWith([creepState("Bob", at(10, 10))], []);

      expect(service.reserveFreeSource("Bob", at(10, 10))).toBeUndefined();
      expect(repository.sources.get("Bob")).toBeUndefined();
    });
  });

  describe("harvestSourceFor", () => {
    it("renvoie la source déjà réservée, sans nouvelle réservation", () => {
      const bob = creepState("Bob", at(10, 10), { sourceId: "away" });
      const { service, log } = serviceWith([bob]);

      expect(service.harvestSourceFor(bob)?.id).toBe("away");
      expect(log.events).toEqual([]);
    });

    it("réserve une source si la sienne a disparu", () => {
      const bob = creepState("Bob", at(10, 10), { sourceId: "gone" });
      const { service, repository } = serviceWith([bob]);

      expect(service.harvestSourceFor(bob)?.id).toBe("close");
      expect(repository.sources.get("Bob")).toBe("close");
    });
  });

  it("releaseSource rend la place du creep", () => {
    const { service, repository } = serviceWith([creepState("Bob", at(10, 10), { sourceId: "close" })]);

    service.releaseSource("Bob");

    expect(repository.sources.get("Bob")).toBeUndefined();
  });
});
