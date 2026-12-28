import { describe, expect, it } from "vitest";
import { SpawnAssignerService } from "../src/spawn/spawn-assigner.service";
import { spawnState } from "./spawn-state.fixture";
import { spawnTicket } from "./ticket.fixture";

describe("SpawnAssignerService", () => {
  it("donne à chaque spawn libre un ticket de sa room", () => {
    const spawns = [
      spawnState("A", { roomName: "W1N1" }),
      spawnState("B", { roomName: "W1N1" }),
      spawnState("C", { roomName: "W2N1" }),
    ];
    const assigner = new SpawnAssignerService({ findFree: () => spawns, count: () => spawns.length });

    const assignments = assigner.assign([
      spawnTicket({ id: "spawn:W1N1:0", roomName: "W1N1" }),
      spawnTicket({ id: "spawn:W2N1:0", roomName: "W2N1" }),
    ]);

    expect(assignments.map((a) => [a.spawn.spawnName, a.ticket?.id])).toEqual([
      ["A", "spawn:W1N1:0"],
      ["B", undefined],
      ["C", "spawn:W2N1:0"],
    ]);
  });
});
