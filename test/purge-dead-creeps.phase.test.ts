import { describe, expect, it } from "vitest";
import { PurgeDeadCreepsPhase } from "../src/creep/purge-dead-creeps.phase";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

describe("PurgeDeadCreepsPhase", () => {
  it("journalise creep.purged pour chaque creep nettoyé", () => {
    const log = new FakeLogger();
    new PurgeDeadCreepsPhase(new FakeCreepRepository([], ["Bob", "Alice"]), log).run();

    expect(log.events).toEqual([
      { level: "info", event: "creep.purged", fields: { creep: "Bob" } },
      { level: "info", event: "creep.purged", fields: { creep: "Alice" } },
    ]);
  });
});
