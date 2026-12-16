import { afterEach, describe, expect, it, vi } from "vitest";
import { AssignmentRepositoryImpl } from "../src/assignment/assignment.repository.impl";

const creep = (name: string, memory: object, spawning = false) => ({
  name,
  memory,
  spawning,
  pos: { x: 10, y: 20, roomName: "W1N1" },
  store: { getUsedCapacity: () => 30, getCapacity: () => 50 },
});

describe("AssignmentRepositoryImpl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste les creeps sortis du spawn avec leur ticket et leur énergie", () => {
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal("Game", {
      creeps: {
        Bob: creep("Bob", { ticketId: "fill:a:0", working: true, sourceId: "src1" }),
        Baby: creep("Baby", {}, true),
        Alice: creep("Alice", {}),
      },
    });

    expect(new AssignmentRepositoryImpl().findCreeps()).toEqual([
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
    vi.stubGlobal("Game", { creeps: { Bob: creep("Bob", memory) } });
    const repository = new AssignmentRepositoryImpl();

    repository.assign("Bob", "fill:a:0");
    expect(memory.ticketId).toBe("fill:a:0");

    repository.release("Bob");
    expect("ticketId" in memory).toBe(false);
  });

  it("écrit working dans la mémoire du creep", () => {
    const memory: { working?: boolean } = {};
    vi.stubGlobal("Game", { creeps: { Bob: creep("Bob", memory) } });

    new AssignmentRepositoryImpl().setWorking("Bob", true);

    expect(memory.working).toBe(true);
  });

  it("donne la position d'une cible, ou undefined si elle a disparu", () => {
    const objects: Record<string, object> = { ext1: { pos: { x: 3, y: 4, roomName: "W1N1" } } };
    vi.stubGlobal("Game", { getObjectById: (id: string) => objects[id] ?? null });
    const repository = new AssignmentRepositoryImpl();

    // ids factices : casts sans risque dans un test
    expect(repository.findTargetPosition("ext1" as Id<StructureExtension>)).toEqual({
      x: 3,
      y: 4,
      roomName: "W1N1",
    });
    expect(repository.findTargetPosition("gone" as Id<StructureExtension>)).toBeUndefined();
  });

  it("écrit puis efface la source réservée dans la mémoire du creep", () => {
    const memory: { sourceId?: string } = {};
    vi.stubGlobal("Game", { creeps: { Bob: creep("Bob", memory) } });
    const repository = new AssignmentRepositoryImpl();

    repository.setSource("Bob", "src1" as Id<Source>); // id factice : cast sans risque dans un test
    expect(memory.sourceId).toBe("src1");

    repository.setSource("Bob", undefined);
    expect("sourceId" in memory).toBe(false);
  });
});
