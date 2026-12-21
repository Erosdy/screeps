import { describe, expect, it } from "vitest";
import { LossService } from "../src/threat/loss.service";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeStructureRepository } from "./fake-structure.repository";
import { FakeThreatRepository } from "./fake-threat.repository";

describe("LossService", () => {
  it("reconnaît nos objets détruits grâce à ce qu'on possédait au tick précédent", () => {
    const threatRepository = new FakeThreatRepository();
    const creepRepository = new FakeCreepRepository();
    const structureRepository = new FakeStructureRepository();
    const lossService = new LossService(threatRepository, creepRepository, structureRepository);
    structureRepository.structures.set("W1N1", [{ id: "s1", structureType: "spawn" }]);
    creepRepository.lifespans.set("W1N1", [
      { id: "c1", creepName: "Bob", ticksToLive: 800 },
      { id: "c2", creepName: "Old", ticksToLive: 1 },
    ]);
    expect(lossService.findLosses("W1N1")).toEqual([]);

    // c2 meurt de vieillesse, h1 est un hostile : aucun des deux n'est une perte.
    threatRepository.destroyedIds.set("W1N1", ["s1", "c1", "c2", "h1"]);

    expect(lossService.findLosses("W1N1")).toEqual([
      { id: "s1", type: "spawn", creepName: undefined },
      { id: "c1", type: "creep", creepName: "Bob" },
    ]);
  });

  it("ne voit aucune perte au premier tick, faute d'inventaire précédent", () => {
    const threatRepository = new FakeThreatRepository();
    threatRepository.destroyedIds.set("W1N1", ["s1"]);

    const lossService = new LossService(
      threatRepository,
      new FakeCreepRepository(),
      new FakeStructureRepository(),
    );

    expect(lossService.findLosses("W1N1")).toEqual([]);
  });
});
