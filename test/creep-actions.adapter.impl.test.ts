import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CreepActionsAdapterImpl } from "../src/creep/creep-actions.adapter.impl";
import { stubScreepsReturnCodes } from "./screeps-return-codes";

// ids factices : casts sans risque dans un test
const sourceId = "src" as Id<Source>;
const extensionId = "ext" as Id<StructureExtension>;
const controllerId = "ctrl" as Id<StructureController>;

describe("CreepActionsAdapterImpl", () => {
  const harvest = vi.fn(() => 0);
  const transfer = vi.fn(() => 0);
  const upgradeController = vi.fn(() => 0);
  const moveTo = vi.fn(() => 0);
  const build = vi.fn(() => 0);
  const objects: Record<string, object> = {
    src: { id: "src" },
    ext: { id: "ext" },
    ctrl: { id: "ctrl" },
    site: { id: "site" },
  };

  beforeEach(() => {
    stubScreepsReturnCodes();
    vi.stubGlobal("RESOURCE_ENERGY", "energy");
    vi.stubGlobal(
      "RoomPosition",
      class {
        readonly x: number;
        readonly y: number;
        readonly roomName: string;
        constructor(x: number, y: number, roomName: string) {
          this.x = x;
          this.y = y;
          this.roomName = roomName;
        }
      },
    );
    vi.stubGlobal("Game", {
      creeps: { Bob: { harvest, transfer, upgradeController, moveTo, build } },
      getObjectById: (id: string) => objects[id] ?? null,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("lance chaque action sur le creep et sa cible", () => {
    const adapter = new CreepActionsAdapterImpl();

    adapter.harvest("Bob", sourceId);
    adapter.transferEnergy("Bob", extensionId);
    adapter.upgradeController("Bob", controllerId);
    adapter.build("Bob", "site" as Id<ConstructionSite>); // id factice : cast sans risque dans un test
    adapter.moveTo("Bob", { x: 5, y: 6, roomName: "W1N1" }, 3);

    expect(harvest).toHaveBeenCalledWith(objects["src"]);
    expect(transfer).toHaveBeenCalledWith(objects["ext"], "energy");
    expect(upgradeController).toHaveBeenCalledWith(objects["ctrl"]);
    expect(build).toHaveBeenCalledWith(objects["site"]);
    expect(moveTo).toHaveBeenCalledWith({ x: 5, y: 6, roomName: "W1N1" }, { range: 3 });
  });

  it("renvoie ERR_NOT_FOUND si le creep ou la cible n'existe plus", () => {
    const adapter = new CreepActionsAdapterImpl();

    expect(adapter.harvest("Ghost", sourceId)).toBe(-5);
    expect(adapter.transferEnergy("Bob", "gone" as Id<StructureExtension>)).toBe(-5);
  });
});
