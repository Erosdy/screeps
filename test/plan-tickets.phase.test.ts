import { describe, expect, it } from "vitest";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import type { Need } from "../src/need/need";
import { PlanTicketsPhase } from "../src/ticket/plan-tickets.phase";
import { TicketBoard } from "../src/ticket/ticket-board";
import { TicketPlanner } from "../src/ticket/ticket-planner.service";
import { BuildTicketSplitter } from "../src/ticket/build-ticket.splitter";
import { FillTicketSplitter } from "../src/ticket/fill-ticket.splitter";
import { SpawnTicketSplitter } from "../src/ticket/spawn-ticket.splitter";
import { UpgradeTicketSplitter } from "../src/ticket/upgrade-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

const planner = () =>
  new TicketPlanner(
    new FillTicketSplitter(new FakeTicketSettingsRepository()),
    new BuildTicketSplitter(new FakeTicketSettingsRepository()),
    new UpgradeTicketSplitter(new FakeTicketSettingsRepository()),
    new SpawnTicketSplitter(new FakeTicketSettingsRepository()),
  );

// ids factices : cast sans risque dans un test
const fill: Need = {
  type: "fill",
  targetId: "ext1" as Id<StructureExtension>,
  roomName: "W1N1",
  missing: 50,
};
const upgrade: Need = {
  type: "upgrade",
  targetId: "ctrl1" as Id<StructureController>,
  roomName: "W1N1",
  ticksToDowngrade: 20000,
};

describe("PlanTicketsPhase", () => {
  it("range dans le board les tickets tirés des needs de toutes les sources", () => {
    const board = new TicketBoard();
    const phase = new PlanTicketsPhase(
      [{ collect: () => [fill] }, { collect: () => [upgrade] }],
      planner(),
      new FakeCreepRepository([creepState("Bob", at(1, 1))]),
      board,
    );

    phase.run();

    expect(board.all().map((ticket) => ticket.id)).toEqual(["fill:ext1:0", "upgrade:ctrl1:0"]);
  });

  it("remplace les tickets du tick précédent", () => {
    const board = new TicketBoard();
    let needs: Need[] = [fill];
    const phase = new PlanTicketsPhase(
      [{ collect: () => needs }],
      planner(),
      new FakeCreepRepository(),
      board,
    );

    phase.run();
    needs = [];
    phase.run();

    expect(board.all()).toEqual([]);
  });
});
