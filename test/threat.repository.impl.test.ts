import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThreatRepositoryImpl } from "../src/threat/threat.repository.impl";

const FIND_HOSTILE_CREEPS = 103;
const FIND_MY_CREEPS = 102;
const FIND_MY_STRUCTURES = 108;
const EVENT_OBJECT_DESTROYED = 2;

interface FakeRoom {
  name: string;
  hostiles: unknown[];
  myCreeps: unknown[];
  myStructures: unknown[];
  events: unknown[];
}

const fakeRoom = (name: string): FakeRoom => ({
  name,
  hostiles: [],
  myCreeps: [],
  myStructures: [],
  events: [],
});

const stubRooms = (rooms: FakeRoom[]): void => {
  const gameRooms: Record<string, unknown> = {};
  for (const room of rooms) {
    gameRooms[room.name] = {
      name: room.name,
      find: (type: number) =>
        ({
          [FIND_HOSTILE_CREEPS]: room.hostiles,
          [FIND_MY_CREEPS]: room.myCreeps,
          [FIND_MY_STRUCTURES]: room.myStructures,
        })[type] ?? [],
      getEventLog: () => room.events,
    };
  }
  vi.stubGlobal("Game", { rooms: gameRooms });
};

const destroyed = (objectId: string) => ({ event: EVENT_OBJECT_DESTROYED, objectId, data: { type: "x" } });

describe("ThreatRepositoryImpl", () => {
  beforeEach(() => {
    vi.stubGlobal("FIND_HOSTILE_CREEPS", FIND_HOSTILE_CREEPS);
    vi.stubGlobal("FIND_MY_CREEPS", FIND_MY_CREEPS);
    vi.stubGlobal("FIND_MY_STRUCTURES", FIND_MY_STRUCTURES);
    vi.stubGlobal("EVENT_OBJECT_DESTROYED", EVENT_OBJECT_DESTROYED);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("résume les hostiles d'une room, et rien sans vision", () => {
    const invaded = fakeRoom("W1N1");
    invaded.hostiles = [
      { owner: { username: "Invader" }, body: [{ type: "attack" }, { type: "move" }, { type: "heal" }] },
      { owner: { username: "Invader" }, body: [{ type: "ranged_attack" }] },
    ];
    stubRooms([invaded, fakeRoom("W2N1")]);
    const repository = new ThreatRepositoryImpl();

    expect(repository.findThreat("W1N1")).toEqual({
      hostiles: 2,
      owners: ["Invader"],
      parts: { attack: 1, ranged_attack: 1, heal: 1, work: 0, claim: 0 },
    });
    expect(repository.findThreat("W2N1")).toEqual({
      hostiles: 0,
      owners: [],
      parts: { attack: 0, ranged_attack: 0, heal: 0, work: 0, claim: 0 },
    });
    expect(repository.findThreat("W9N9")).toBeUndefined();
  });

  it("liste les ids détruits au tick précédent, et rien sans vision", () => {
    const room = fakeRoom("W1N1");
    room.events = [destroyed("s1"), { event: 1, objectId: "c1", data: {} }, destroyed("h1")];
    stubRooms([room]);
    const repository = new ThreatRepositoryImpl();

    expect(repository.findDestroyedIds("W1N1")).toEqual(["s1", "h1"]);
    expect(repository.findDestroyedIds("W9N9")).toEqual([]);
  });
});
