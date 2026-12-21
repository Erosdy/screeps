import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RoomRepository } from "../src/room/room.repository";
import { ThreatRepositoryImpl } from "../src/threat/threat.repository.impl";

const FIND_HOSTILE_CREEPS = 103;
const FIND_MY_CREEPS = 102;
const FIND_MY_STRUCTURES = 108;
const EVENT_OBJECT_DESTROYED = 2;

interface FakeRoom {
  name: string;
  controller: { my: boolean };
  hostiles: unknown[];
  myCreeps: unknown[];
  myStructures: unknown[];
  events: unknown[];
}

const fakeRoom = (name: string, my = true): FakeRoom => ({
  name,
  controller: { my },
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
      controller: room.controller,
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

  it("résume les hostiles de chaque room possédée, room calme comprise", () => {
    const invaded = fakeRoom("W1N1");
    invaded.hostiles = [
      { owner: { username: "Invader" }, body: [{ type: "attack" }, { type: "move" }, { type: "heal" }] },
      { owner: { username: "Invader" }, body: [{ type: "ranged_attack" }] },
    ];
    stubRooms([invaded, fakeRoom("W2N1"), fakeRoom("W3N1", false)]);

    expect(new ThreatRepositoryImpl(new RoomRepository()).findRoomThreats()).toEqual([
      {
        roomName: "W1N1",
        hostiles: 2,
        owners: ["Invader"],
        parts: { attack: 1, ranged_attack: 1, heal: 1, work: 0, claim: 0 },
      },
      {
        roomName: "W2N1",
        hostiles: 0,
        owners: [],
        parts: { attack: 0, ranged_attack: 0, heal: 0, work: 0, claim: 0 },
      },
    ]);
  });

  it("reconnaît nos objets détruits grâce à ce qu'on possédait au tick précédent", () => {
    const room = fakeRoom("W1N1");
    room.myStructures = [{ id: "s1", structureType: "spawn" }];
    room.myCreeps = [
      { id: "c1", name: "Bob", ticksToLive: 800 },
      { id: "c2", name: "Old", ticksToLive: 1 },
    ];
    stubRooms([room]);
    const repository = new ThreatRepositoryImpl(new RoomRepository());
    expect(repository.findLosses()).toEqual([]);

    room.myStructures = [];
    room.myCreeps = [];
    // c2 meurt de vieillesse, h1 est un hostile : aucun des deux n'est une perte.
    room.events = [destroyed("s1"), destroyed("c1"), destroyed("c2"), destroyed("h1")];
    stubRooms([room]);

    expect(repository.findLosses()).toEqual([
      { roomName: "W1N1", id: "s1", type: "spawn", creepName: undefined },
      { roomName: "W1N1", id: "c1", type: "creep", creepName: "Bob" },
    ]);
  });
});
