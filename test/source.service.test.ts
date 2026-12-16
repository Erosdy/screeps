import { describe, expect, it } from "vitest";
import type { CreepState } from "../src/creep/creep-state";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";

// ids factices : casts sans risque dans un test
const close: HarvestSource = { id: "close" as Id<Source>, pos: at(12, 10), slots: 1 };
const away: HarvestSource = { id: "away" as Id<Source>, pos: at(30, 10), slots: 2 };

const serviceWith = (
  creeps: CreepState[],
  harvestSources: HarvestSource[] = [close, away],
): { service: SourceService; repository: FakeCreepRepository } => {
  const repository = new FakeCreepRepository(creeps);
  return { service: new SourceService({ findAll: () => harvestSources }, repository), repository };
};

describe("SourceService", () => {
  describe("reserveFreeSource", () => {
    it("réserve la source la plus proche qui a une place libre", () => {
      const { service, repository } = serviceWith([creepState("Bob", at(10, 10))]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("close");
      expect(repository.sources.get("Bob")).toBe("close");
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

    it("prend la plus proche quand toutes sont pleines", () => {
      const { service } = serviceWith([
        creepState("Alice", at(10, 10), { sourceId: "close" }),
        creepState("Carol", at(10, 10), { sourceId: "away" }),
        creepState("Dave", at(10, 10), { sourceId: "away" }),
        creepState("Bob", at(10, 10)),
      ]);

      expect(service.reserveFreeSource("Bob", at(10, 10))?.id).toBe("close");
    });

    it("ne réserve rien sans source", () => {
      const { service, repository } = serviceWith([creepState("Bob", at(10, 10))], []);

      expect(service.reserveFreeSource("Bob", at(10, 10))).toBeUndefined();
      expect(repository.sources.get("Bob")).toBeUndefined();
    });
  });

  it("releaseSource rend la place du creep", () => {
    const { service, repository } = serviceWith([creepState("Bob", at(10, 10), { sourceId: "close" })]);

    service.releaseSource("Bob");

    expect(repository.sources.get("Bob")).toBeUndefined();
  });
});
