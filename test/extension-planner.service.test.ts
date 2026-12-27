import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Position } from "../src/map/position";
import type { BuildingActionsAdapter } from "../src/planning/building-actions.adapter";
import { ExtensionPlannerService } from "../src/planning/extension-planner.service";
import type { RoomLayout } from "../src/planning/room-layout";
import type { ConstructionSiteState } from "../src/room/construction-site";
import { FakeLogger } from "./fake-logger";
import { drawLayout } from "./room-layout.fixture";
import { stubScreepsReturnCodes } from "./screeps-return-codes";

class FakeBuildingActionsAdapter implements BuildingActionsAdapter {
  readonly placed: Position[] = [];
  code: ScreepsReturnCode = 0;

  placeSite(pos: Position): ScreepsReturnCode {
    this.placed.push(pos);
    return this.code;
  }
}

const build = (layout: RoomLayout | undefined, sites: ConstructionSiteState[] = []) => {
  const buildingActionsAdapter = new FakeBuildingActionsAdapter();
  const logger = new FakeLogger();
  const service = new ExtensionPlannerService(
    { findOwnedNames: () => ["W1N1"] },
    { findAll: () => sites },
    { find: () => layout },
    buildingActionsAdapter,
    logger,
  );
  return { service, buildingActionsAdapter, logger };
};

const siteIn = (roomName: string): ConstructionSiteState => ({
  // id factice : cast sans risque dans un test
  id: "site1" as Id<ConstructionSite>,
  roomName,
  missing: 100,
});

const corner = ["S..", "...", "..."];

describe("ExtensionPlannerService", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
    vi.stubGlobal("STRUCTURE_EXTENSION", "extension");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pose une extension et dit où elle en est", () => {
    const { service, buildingActionsAdapter, logger } = build(drawLayout(corner));

    service.planAll();

    expect(buildingActionsAdapter.placed).toHaveLength(1);
    expect(logger.events).toMatchObject([
      { level: "info", event: "site.placed", fields: { room: "W1N1", spawnRange: 2, built: 0, max: 5 } },
    ]);
  });

  it("attend la fin du chantier en cours dans la room, pas celui d'une autre", () => {
    const busy = build(drawLayout(corner), [siteIn("W1N1")]);
    const free = build(drawLayout(corner), [siteIn("W2N2")]);

    busy.service.planAll();
    free.service.planAll();

    expect(busy.buildingActionsAdapter.placed).toEqual([]);
    expect(free.buildingActionsAdapter.placed).toHaveLength(1);
  });

  it("ne pose rien quand le niveau du contrôleur n'en permet pas plus", () => {
    const levelOne = build(drawLayout(corner, 0));
    const complete = build(drawLayout(["S.E", "...", "..."], 1));

    levelOne.service.planAll();
    complete.service.planAll();

    expect(levelOne.buildingActionsAdapter.placed).toEqual([]);
    expect(complete.buildingActionsAdapter.placed).toEqual([]);
  });

  it("ne pose rien dans une room sans spawn", () => {
    const { service, buildingActionsAdapter } = build(undefined);

    service.planAll();

    expect(buildingActionsAdapter.placed).toEqual([]);
  });

  it("logge une seule fois qu'il n'y a pas de place", () => {
    const { service, logger } = build(drawLayout(["S."]));

    service.planAll();
    service.planAll();

    expect(logger.events).toMatchObject([
      { level: "warn", event: "site.failed", fields: { room: "W1N1", reason: "no_position" } },
    ]);
  });

  it("logge le refus du jeu, et de nouveau si le code change", () => {
    const { service, buildingActionsAdapter, logger } = build(drawLayout(corner));

    buildingActionsAdapter.code = -7;
    service.planAll();
    service.planAll();
    buildingActionsAdapter.code = -8;
    service.planAll();

    expect(logger.events.map((logged) => logged.fields["code"])).toEqual([-7, -8]);
  });
});
