import { beforeEach, describe, expect, it } from "vitest";
import { actionStatus } from "../src/creep/action-status";
import type { CreepContext } from "../src/creep/creep-context";
import { at, creepState } from "./creep-state.fixture";
import { FakeLogger } from "./fake-logger";
import { stubScreepsReturnCodes } from "./screeps-return-codes";

const context: CreepContext = {
  creep: creepState("Bob", at(10, 10)),
  working: false,
  ticket: undefined,
  target: undefined,
  source: undefined,
};

describe("actionStatus", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
  });

  it("OK et ERR_TIRED : l'action est en cours", () => {
    const log = new FakeLogger();

    expect(actionStatus(OK, "move", context, log)).toBe("running");
    expect(actionStatus(ERR_TIRED, "move", context, log)).toBe("running");
    expect(log.events).toEqual([]);
  });

  it("un échec attendu fait échouer le nœud sans log", () => {
    const log = new FakeLogger();

    expect(actionStatus(ERR_FULL, "transfer-energy", context, log, [ERR_FULL])).toBe("failure");
    expect(log.events).toEqual([]);
  });

  it("un échec anormal est loggé en warn", () => {
    const log = new FakeLogger();

    expect(actionStatus(ERR_INVALID_TARGET, "harvest", context, log)).toBe("failure");
    expect(log.events).toEqual([
      {
        level: "warn",
        event: "creep.action_failed",
        fields: { creep: "Bob", ticketId: undefined, action: "harvest", code: -7 },
      },
    ]);
  });
});
