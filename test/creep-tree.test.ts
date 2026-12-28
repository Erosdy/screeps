import { beforeEach, describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import { ActionReporter } from "../src/creep/action-reporter";
import { ActionCounter } from "../src/metrics/action-counter";
import type { CreepContext } from "../src/creep/creep-context";
import type { CreepState } from "../src/creep/creep-state";
import { buildCreepTree } from "../src/creep/creep-tree";
import { WorkCycleService } from "../src/creep/work-cycle.service";
import type { Position } from "../src/map/position";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import type { CreepTicket } from "../src/ticket/ticket";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepActionsAdapter } from "./fake-creep-actions.adapter";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";
import { stubScreepsReturnCodes } from "./screeps-return-codes";
import { buildTicket, fillTicket, upgradeTicket } from "./ticket.fixture";

// ids factices : casts sans risque dans un test
const source: HarvestSource = { id: "src" as Id<Source>, pos: at(12, 10), slots: 2 };
const fill: CreepTicket = fillTicket({ targetId: "ext" as Id<StructureExtension> });
const build: CreepTicket = buildTicket({ targetId: "site" as Id<ConstructionSite> });
const upgrade: CreepTicket = upgradeTicket({ targetId: "ctrl" as Id<StructureController> });

interface Run {
  readonly actions: FakeCreepActionsAdapter;
  readonly repository: FakeCreepRepository;
  readonly log: FakeLogger;
  /** Le contexte après le passage de l'arbre. */
  readonly context: CreepContext;
}

/** Évalue l'arbre pour un creep, avec son ticket et la position de la cible. */
const run = (creep: CreepState, ticket?: CreepTicket, target?: Position): Run => {
  const repository = new FakeCreepRepository([creep]);
  const log = new FakeLogger();
  const actions = new FakeCreepActionsAdapter();
  const sources = new SourceService({ findAll: () => [source] }, repository, log);
  const assigner = new AssignerService(repository, { findPosition: () => undefined }, log);
  const tree = buildCreepTree(
    new WorkCycleService(repository, sources, assigner, log),
    sources,
    actions,
    new ActionReporter(log, new ActionCounter()),
  );
  const context: CreepContext = { creep, ticket, target, source: undefined };
  tree.tick(context);
  return { actions, repository, log, context };
};

describe("arbre du creep polyvalent", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
  });

  describe("récolter", () => {
    it("un creep vide réserve une source et y va", () => {
      const { actions, repository } = run(
        creepState("Bob", at(20, 10), { ticketId: fill.id }),
        fill,
        at(5, 5),
      );

      expect(repository.sources.get("Bob")).toBe("src");
      expect(actions.calls).toEqual(["Bob move 12,10 range 1"]);
    });

    it("au contact de sa source, il récolte", () => {
      const { actions } = run(creepState("Bob", at(11, 10), { sourceId: "src", energy: 20 }));

      expect(actions.calls).toEqual(["Bob harvest src"]);
    });
  });

  describe("livrer", () => {
    it("plein, il part livrer : working, source rendue, en route vers la cible", () => {
      const creep = creepState("Bob", at(11, 10), { ticketId: fill.id, sourceId: "src", energy: 50 });
      const { actions, repository, context } = run(creep, fill, at(5, 5));

      expect(context.creep).toMatchObject({ working: true, sourceId: undefined });
      expect(repository.working.get("Bob")).toBe(true);
      expect(repository.sources.get("Bob")).toBeUndefined();
      expect(actions.calls).toEqual(["Bob move 5,5 range 1"]);
    });

    it("s'arrête à 3 cases du controller pour un ticket upgrade", () => {
      const creep = creepState("Bob", at(20, 20), { ticketId: upgrade.id, energy: 50, working: true });

      expect(run(creep, upgrade, at(30, 20)).actions.calls).toEqual(["Bob move 30,20 range 3"]);
      expect(run(creep, upgrade, at(23, 20)).actions.calls).toEqual(["Bob upgrade-controller ctrl"]);
    });

    it("au contact d'une extension, il transfère son énergie", () => {
      const creep = creepState("Bob", at(5, 6), { ticketId: fill.id, energy: 50, working: true });

      expect(run(creep, fill, at(5, 5)).actions.calls).toEqual(["Bob transfer-energy ext"]);
    });

    it("construit le chantier à 3 cases", () => {
      const creep = creepState("Bob", at(20, 20), { ticketId: build.id, energy: 50, working: true });

      expect(run(creep, build, at(30, 20)).actions.calls).toEqual(["Bob move 30,20 range 3"]);
      expect(run(creep, build, at(23, 20)).actions.calls).toEqual(["Bob build site"]);
    });

    it("plein et sans ticket, il attend sans rien faire", () => {
      const creep = creepState("Bob", at(5, 6), { energy: 50, working: true });

      expect(run(creep).actions.calls).toEqual([]);
    });
  });

  it("vide en fin de trajet : libère son ticket et repart récolter dans le même tick", () => {
    const creep = creepState("Bob", at(5, 6), { ticketId: fill.id, energy: 0, working: true });
    const { actions, repository, context } = run(creep, fill, at(5, 5));

    expect(context.creep).toMatchObject({ working: false, ticketId: undefined });
    expect(repository.working.get("Bob")).toBe(false);
    expect(repository.tickets.get("Bob")).toBeUndefined();
    expect(actions.calls).toEqual(["Bob move 12,10 range 1"]);
  });
});
