import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpawnActionsAdapterImpl } from "../src/spawn/spawn-actions.adapter.impl";
import { stubScreepsReturnCodes } from "./screeps-return-codes";

describe("SpawnActionsAdapterImpl", () => {
  const spawnCreep = vi.fn(() => 0);

  beforeEach(() => {
    stubScreepsReturnCodes();
    vi.stubGlobal("Game", { spawns: { Spawn1: { spawnCreep } } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("lance le spawn avec le corps et le nom", () => {
    expect(new SpawnActionsAdapterImpl().spawnCreep("Spawn1", "Bob", ["work", "carry", "move"])).toBe(0);
    expect(spawnCreep).toHaveBeenCalledWith(["work", "carry", "move"], "Bob");
  });

  it("renvoie ERR_NOT_FOUND si le spawn n'existe plus", () => {
    expect(new SpawnActionsAdapterImpl().spawnCreep("Ghost", "Bob", [])).toBe(-5);
  });
});
