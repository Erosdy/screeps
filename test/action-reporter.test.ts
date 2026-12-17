import { beforeEach, describe, expect, it } from "vitest";
import { ActionReporter } from "../src/creep/action-reporter";
import type { CreepContext } from "../src/creep/creep-context";
import { ActionCounter } from "../src/metrics/action-counter";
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

const setup = (): { reporter: ActionReporter; counter: ActionCounter; log: FakeLogger } => {
  const log = new FakeLogger();
  const counter = new ActionCounter();
  return { reporter: new ActionReporter(log, counter), counter, log };
};

describe("ActionReporter", () => {
  beforeEach(() => {
    stubScreepsReturnCodes();
  });

  it("OK et ERR_TIRED : l'action est en cours", () => {
    const { reporter, log } = setup();

    expect(reporter.status(OK, "move", context)).toBe("running");
    expect(reporter.status(ERR_TIRED, "move", context)).toBe("running");
    expect(log.events).toEqual([]);
  });

  it("un échec attendu fait échouer le nœud sans log", () => {
    const { reporter, log } = setup();

    expect(reporter.status(ERR_FULL, "transfer-energy", context, [ERR_FULL])).toBe("failure");
    expect(log.events).toEqual([]);
  });

  it("un échec anormal est loggé en warn", () => {
    const { reporter, log } = setup();

    expect(reporter.status(ERR_INVALID_TARGET, "harvest", context)).toBe("failure");
    expect(log.events).toEqual([
      {
        level: "warn",
        event: "creep.action_failed",
        fields: { creep: "Bob", ticketId: undefined, action: "harvest", code: -7 },
      },
    ]);
  });

  it("compte chaque code, codes tolérés compris", () => {
    const { reporter, counter } = setup();

    reporter.status(ERR_TIRED, "move", context);
    reporter.status(ERR_TIRED, "move", context);
    reporter.status(OK, "harvest", context);

    expect(counter.drain()).toEqual({ "move:-11": 2, "harvest:0": 1 });
  });
});
