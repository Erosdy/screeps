import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuildingActionsAdapterImpl } from "../src/planning/building-actions.adapter.impl";
import { stubScreepsReturnCodes } from "./screeps-return-codes";

describe("BuildingActionsAdapterImpl.placeSite", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pose le chantier dans la room et renvoie le code du jeu", () => {
    const createConstructionSite = vi.fn(() => -8);
    vi.stubGlobal("Game", { rooms: { W1N1: { createConstructionSite } } });

    const code = new BuildingActionsAdapterImpl().placeSite({ x: 3, y: 4, roomName: "W1N1" }, "extension");

    expect(createConstructionSite).toHaveBeenCalledWith(3, 4, "extension");
    expect(code).toBe(-8);
  });

  it("renvoie ERR_NOT_FOUND si la room n'est plus visible", () => {
    vi.stubGlobal("Game", { rooms: {} });

    const code = new BuildingActionsAdapterImpl().placeSite({ x: 3, y: 4, roomName: "W1N1" }, "extension");

    expect(code).toBe(-5);
  });
});
