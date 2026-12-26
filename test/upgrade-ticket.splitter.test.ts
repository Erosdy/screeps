import { describe, expect, it } from "vitest";
import type { UpgradeNeed } from "../src/need/need";
import { UpgradeTicketSplitter } from "../src/ticket/upgrade-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

const controllerId = "ctrl1" as Id<StructureController>; // id factice : cast sans risque dans un test
const upgrade: UpgradeNeed = { type: "upgrade", targetId: controllerId, roomName: "W1N1" };

describe("UpgradeTicketSplitter", () => {
  it("crée autant de tickets que de creeps", () => {
    expect(
      new UpgradeTicketSplitter(new FakeTicketSettingsRepository()).split(upgrade, { creepCount: 2 }),
    ).toEqual([
      { id: "upgrade:ctrl1:0", type: "upgrade", targetId: controllerId, priority: 1, roomName: "W1N1" },
      { id: "upgrade:ctrl1:1", type: "upgrade", targetId: controllerId, priority: 1, roomName: "W1N1" },
    ]);
  });

  it("ne crée aucun ticket sans creep", () => {
    expect(
      new UpgradeTicketSplitter(new FakeTicketSettingsRepository()).split(upgrade, { creepCount: 0 }),
    ).toEqual([]);
  });
});
