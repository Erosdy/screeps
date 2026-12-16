import { afterEach, describe, expect, it, vi } from "vitest";
import { TicketTargetRepositoryImpl } from "../src/ticket/ticket-target.repository.impl";

describe("TicketTargetRepositoryImpl.findPosition", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("donne la position d'une cible, ou undefined si elle a disparu", () => {
    const objects: Record<string, object> = { ext1: { pos: { x: 3, y: 4, roomName: "W1N1" } } };
    vi.stubGlobal("Game", { getObjectById: (id: string) => objects[id] ?? null });
    const repository = new TicketTargetRepositoryImpl();

    // ids factices : casts sans risque dans un test
    expect(repository.findPosition("ext1" as Id<StructureExtension>)).toEqual({
      x: 3,
      y: 4,
      roomName: "W1N1",
    });
    expect(repository.findPosition("gone" as Id<StructureExtension>)).toBeUndefined();
  });
});
