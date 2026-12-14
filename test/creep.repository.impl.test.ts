import { afterEach, describe, expect, it, vi } from "vitest";
import { CreepRepositoryImpl } from "../src/creep/creep.repository.impl";

const creep = {};

const stubWorld = (creepsMemory: Record<string, object> | undefined, aliveCreeps: Record<string, object>) => {
  vi.stubGlobal("Memory", { creeps: creepsMemory });
  vi.stubGlobal("Game", { creeps: aliveCreeps });
};

describe("CreepRepositoryImpl.purgeDead", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("supprime uniquement la mémoire des creeps morts", () => {
    const creepsMemory = { alice: {}, bob: {} };
    stubWorld(creepsMemory, { alice: creep });

    expect(new CreepRepositoryImpl().purgeDead()).toEqual(["bob"]);
    expect(Object.keys(creepsMemory)).toEqual(["alice"]);
  });

  it("ne plante pas si Memory.creeps n'existe pas encore", () => {
    stubWorld(undefined, {});

    expect(new CreepRepositoryImpl().purgeDead()).toEqual([]);
  });

  it("relit Memory à chaque appel au lieu de garder une référence périmée", () => {
    const repository = new CreepRepositoryImpl();
    stubWorld({ old: {} }, {});
    repository.purgeDead();

    stubWorld({ fresh: {} }, {}); // simule le nouvel objet Memory d'un tick suivant
    expect(repository.purgeDead()).toEqual(["fresh"]);
  });
});

describe("CreepRepositoryImpl.count", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("compte les creeps vivants", () => {
    stubWorld({}, { alice: creep, bob: creep });

    expect(new CreepRepositoryImpl().count()).toBe(2);
  });
});
