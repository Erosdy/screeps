import { describe, expect, it } from "vitest";
import type { RoomRepository } from "../src/room/room.repository";
import type { SpawnRepository } from "../src/spawn/spawn.repository";
import { noHostileParts } from "../src/threat/no-hostile-parts";
import type { RoomThreat } from "../src/threat/room-threat";
import { LossService } from "../src/threat/loss.service";
import { ThreatWatchService } from "../src/threat/threat-watch.service";
import { creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";
import { FakeStructureRepository } from "./fake-structure.repository";
import { FakeThreatRepository } from "./fake-threat.repository";

const ownedRooms = (names: readonly string[]): RoomRepository => ({ findOwnedNames: () => [...names] });
const spawnsCount = (count: () => number): SpawnRepository => ({ findFree: () => [], count });
const aliveCreeps = (): FakeCreepRepository =>
  new FakeCreepRepository([creepState("Bob", { x: 1, y: 1, roomName: "W1N1" })]);

const noLosses = (threats: FakeThreatRepository): LossService =>
  new LossService(threats, new FakeCreepRepository(), new FakeStructureRepository());

const calm: RoomThreat = { hostiles: 0, owners: [], parts: noHostileParts() };
const invaded: RoomThreat = {
  hostiles: 2,
  owners: ["Invader"],
  parts: { ...noHostileParts(), attack: 3, heal: 1 },
};

describe("ThreatWatchService", () => {
  it("logge l'arrivée des hostiles une seule fois, puis leur départ avec la durée", () => {
    const threats = new FakeThreatRepository();
    const log = new FakeLogger();
    const watcher = new ThreatWatchService(
      ownedRooms(["W1N1"]),
      threats,
      noLosses(threats),
      aliveCreeps(),
      spawnsCount(() => 1),
      log,
    );

    threats.threats.set("W1N1", invaded);
    watcher.watch(100);
    watcher.watch(101);
    threats.threats.set("W1N1", calm);
    watcher.watch(130);

    expect(log.events).toEqual([
      {
        level: "warn",
        event: "room.hostiles_seen",
        fields: {
          room: "W1N1",
          hostiles: 2,
          owners: "Invader",
          attack: 3,
          ranged_attack: 0,
          heal: 1,
          work: 0,
          claim: 0,
        },
      },
      { level: "info", event: "room.hostiles_left", fields: { room: "W1N1", ticks: 30 } },
    ]);
  });

  it("oublie les hostiles d'une room perdue : ils ne sont pas loggés comme partis", () => {
    const threats = new FakeThreatRepository();
    const log = new FakeLogger();
    const rooms: string[] = ["W1N1"];
    const watcher = new ThreatWatchService(
      ownedRooms(rooms),
      threats,
      noLosses(threats),
      aliveCreeps(),
      spawnsCount(() => 1),
      log,
    );
    threats.threats.set("W1N1", invaded);
    watcher.watch(100);

    rooms.pop();
    watcher.watch(101);

    expect(log.events.map((event) => event.event)).toEqual(["room.hostiles_seen"]);
  });

  it("logge nos pertes : creep tué en warn, spawn détruit en error", () => {
    const threats = new FakeThreatRepository();
    const creepRepository = new FakeCreepRepository();
    const structureRepository = new FakeStructureRepository();
    const log = new FakeLogger();
    const watcher = new ThreatWatchService(
      ownedRooms(["W1N1"]),
      threats,
      new LossService(threats, creepRepository, structureRepository),
      aliveCreeps(),
      spawnsCount(() => 1),
      log,
    );
    creepRepository.lifespans.set("W1N1", [{ id: "c1", creepName: "Bob", ticksToLive: 800 }]);
    structureRepository.structures.set("W1N1", [
      { id: "s1", structureType: "spawn" },
      { id: "e1", structureType: "extension" },
    ]);
    watcher.watch(1);

    threats.destroyedIds.set("W1N1", ["c1", "s1", "e1"]);
    watcher.watch(2);

    expect(log.events).toEqual([
      { level: "warn", event: "creep.killed", fields: { creep: "Bob", room: "W1N1" } },
      {
        level: "error",
        event: "structure.destroyed",
        fields: { room: "W1N1", structureType: "spawn", id: "s1" },
      },
      {
        level: "warn",
        event: "structure.destroyed",
        fields: { room: "W1N1", structureType: "extension", id: "e1" },
      },
    ]);
  });

  it("logge la mort de la colonie une seule fois, puis sa renaissance avec la durée", () => {
    const log = new FakeLogger();
    let spawns = 0;
    const threats = new FakeThreatRepository();
    const watcher = new ThreatWatchService(
      ownedRooms([]),
      threats,
      noLosses(threats),
      new FakeCreepRepository(),
      spawnsCount(() => spawns),
      log,
    );

    watcher.watch(10);
    watcher.watch(11);
    spawns = 1;
    watcher.watch(510);

    expect(log.events).toEqual([
      { level: "error", event: "colony.dead", fields: {} },
      { level: "info", event: "colony.revived", fields: { ticks: 500 } },
    ]);
  });
});
