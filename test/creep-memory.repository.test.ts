import { describe, expect, it } from "vitest";
import { MemoryCreepRepository } from "../src/creep/creep-memory.repository";

const creep = {} as Creep;

describe("MemoryCreepRepository.purgeDead", () => {
  it("supprime uniquement la mémoire des creeps morts", () => {
    const memory: Record<string, CreepMemory> = { alice: {}, bob: {} };
    const repository = new MemoryCreepRepository(
      () => memory,
      () => ({ alice: creep }),
    );

    expect(repository.purgeDead()).toEqual(["bob"]);
    expect(Object.keys(memory)).toEqual(["alice"]);
  });

  it("ne plante pas si Memory.creeps n'existe pas encore", () => {
    const repository = new MemoryCreepRepository(
      () => undefined,
      () => ({}),
    );

    expect(repository.purgeDead()).toEqual([]);
  });

  it("relit les sources à chaque appel au lieu de garder une référence périmée", () => {
    let memory: Record<string, CreepMemory> = { old: {} };
    const repository = new MemoryCreepRepository(
      () => memory,
      () => ({}),
    );

    memory = { fresh: {} }; // simule le nouvel objet Memory d'un tick suivant
    expect(repository.purgeDead()).toEqual(["fresh"]);
  });
});
