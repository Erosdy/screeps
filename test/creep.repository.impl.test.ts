import { describe, expect, it } from "vitest";
import { CreepRepositoryImpl } from "../src/creep/creep.repository.impl";

const creep = {} as Creep;

describe("CreepRepositoryImpl.purgeDead", () => {
  it("supprime uniquement la mémoire des creeps morts", () => {
    const memory: Record<string, CreepMemory> = { alice: {}, bob: {} };
    const repository = new CreepRepositoryImpl(
      () => memory,
      () => ({ alice: creep }),
    );

    expect(repository.purgeDead()).toEqual(["bob"]);
    expect(Object.keys(memory)).toEqual(["alice"]);
  });

  it("ne plante pas si Memory.creeps n'existe pas encore", () => {
    const repository = new CreepRepositoryImpl(
      () => undefined,
      () => ({}),
    );

    expect(repository.purgeDead()).toEqual([]);
  });

  it("relit les sources à chaque appel au lieu de garder une référence périmée", () => {
    let memory: Record<string, CreepMemory> = { old: {} };
    const repository = new CreepRepositoryImpl(
      () => memory,
      () => ({}),
    );

    memory = { fresh: {} }; // simule le nouvel objet Memory d'un tick suivant
    expect(repository.purgeDead()).toEqual(["fresh"]);
  });
});
