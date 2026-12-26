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

  it("compte les creeps par room, creeps en train de spawner compris", () => {
    vi.stubGlobal("Game", {
      creeps: {
        alice: { room: { name: "W1N1" }, spawning: true },
        bob: { room: { name: "W1N1" }, spawning: false },
        carol: { room: { name: "W2N1" }, spawning: false },
      },
    });

    expect(new CreepRepositoryImpl().countByRoom()).toEqual(
      new Map([
        ["W1N1", 2],
        ["W2N1", 1],
      ]),
    );
  });
});

const readyCreep = (name: string, memory: object, spawning = false) => ({
  name,
  memory,
  spawning,
  pos: { x: 10, y: 20, roomName: "W1N1" },
  store: { getUsedCapacity: () => 30, getCapacity: () => 50 },
});

describe("CreepRepositoryImpl : creeps prêts et leur cycle", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste les creeps sortis du spawn avec leur ticket et leur énergie", () => {
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal("Game", {
      creeps: {
        Bob: readyCreep("Bob", { ticketId: "fill:a:0", working: true, sourceId: "src1" }),
        Baby: readyCreep("Baby", {}, true),
        Alice: readyCreep("Alice", {}),
      },
    });

    expect(new CreepRepositoryImpl().findReady()).toEqual([
      {
        creepName: "Bob",
        ticketId: "fill:a:0",
        pos: { x: 10, y: 20, roomName: "W1N1" },
        energy: 30,
        energyCapacity: 50,
        working: true,
        sourceId: "src1",
      },
      {
        creepName: "Alice",
        ticketId: undefined,
        pos: { x: 10, y: 20, roomName: "W1N1" },
        energy: 30,
        energyCapacity: 50,
        working: false,
        sourceId: undefined,
      },
    ]);
  });

  it("écrit puis efface le ticket dans la mémoire du creep", () => {
    const memory: { ticketId?: string } = {};
    vi.stubGlobal("Game", { creeps: { Bob: readyCreep("Bob", memory) } });
    const repository = new CreepRepositoryImpl();

    repository.setTicket("Bob", "fill:a:0");
    expect(memory.ticketId).toBe("fill:a:0");

    repository.clearTicket("Bob");
    expect("ticketId" in memory).toBe(false);
  });

  it("écrit working dans la mémoire du creep", () => {
    const memory: { working?: boolean } = {};
    vi.stubGlobal("Game", { creeps: { Bob: readyCreep("Bob", memory) } });

    new CreepRepositoryImpl().setWorking("Bob", true);

    expect(memory.working).toBe(true);
  });

  it("écrit puis efface la source réservée dans la mémoire du creep", () => {
    const memory: { sourceId?: string } = {};
    vi.stubGlobal("Game", { creeps: { Bob: readyCreep("Bob", memory) } });
    const repository = new CreepRepositoryImpl();

    repository.setSource("Bob", "src1" as Id<Source>); // id factice : cast sans risque dans un test
    expect(memory.sourceId).toBe("src1");

    repository.setSource("Bob", undefined);
    expect("sourceId" in memory).toBe(false);
  });

  it("donne l'id, le nom et la vie restante de nos creeps d'une room", () => {
    vi.stubGlobal("Game", {
      creeps: {
        Bob: { id: "c1", name: "Bob", ticksToLive: 800, room: { name: "W1N1" } },
        Baby: { id: "c2", name: "Baby", ticksToLive: undefined, room: { name: "W1N1" } },
        Away: { id: "c3", name: "Away", ticksToLive: 500, room: { name: "W2N1" } },
      },
    });

    expect(new CreepRepositoryImpl().findLifespansInRoom("W1N1")).toEqual([
      { id: "c1", creepName: "Bob", ticksToLive: 800 },
      { id: "c2", creepName: "Baby", ticksToLive: undefined },
    ]);
  });
});
