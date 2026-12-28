import { describe, expect, it } from "vitest";
import type { UpgradeNeed } from "../src/need/need";
import { UpgradeTicketSplitter } from "../src/ticket/upgrade-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";
import { upgradeNeed } from "./need.fixture";

const controllerId = "ctrl1" as Id<StructureController>; // id factice : cast sans risque dans un test
const upgrade: UpgradeNeed = upgradeNeed({ targetId: controllerId, ticksToDowngrade: 6000 });

describe("UpgradeTicketSplitter", () => {
  it("crée autant de tickets que de creeps", () => {
    expect(
      new UpgradeTicketSplitter(new FakeTicketSettingsRepository()).split(upgrade, { creepCount: 2 }),
    ).toMatchObject([
      { id: "upgrade:ctrl1:0", type: "upgrade", targetId: controllerId, priority: 1, roomName: "W1N1" },
      { id: "upgrade:ctrl1:1", type: "upgrade", targetId: controllerId, priority: 1, roomName: "W1N1" },
    ]);
  });

  it("rend urgent un seul ticket quand le controller passe sous le seuil", () => {
    const tickets = new UpgradeTicketSplitter(new FakeTicketSettingsRepository()).split(
      { ...upgrade, ticksToDowngrade: 5999 },
      { creepCount: 3 },
    );

    expect(tickets.map((ticket) => [ticket.id, ticket.priority])).toEqual([
      ["upgrade:ctrl1:0", 5],
      ["upgrade:ctrl1:1", 1],
      ["upgrade:ctrl1:2", 1],
    ]);
  });

  it("ne crée aucun ticket sans creep", () => {
    expect(
      new UpgradeTicketSplitter(new FakeTicketSettingsRepository()).split(upgrade, { creepCount: 0 }),
    ).toEqual([]);
  });
});
