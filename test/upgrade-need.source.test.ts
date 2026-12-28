import { describe, expect, it } from "vitest";
import { UpgradeNeedSource } from "../src/need/upgrade-need.source";

describe("UpgradeNeedSource", () => {
  it("émet un need par controller possédé", () => {
    const controllerId = "ctrl1" as Id<StructureController>; // id factice : cast sans risque dans un test
    const source = new UpgradeNeedSource({
      findOwned: () => [{ id: controllerId, roomName: "W1N1", ticksToDowngrade: 5000 }],
    });

    expect(source.collect()).toMatchObject([
      { type: "upgrade", targetId: "ctrl1", roomName: "W1N1", ticksToDowngrade: 5000 },
    ]);
  });
});
