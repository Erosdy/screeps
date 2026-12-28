import { describe, expect, it } from "vitest";
import { ProfileSection } from "../src/kernel/profile-section";
import type { GameMetrics } from "../src/metrics/game-metrics";
import { ActionCounter } from "../src/metrics/action-counter";
import { MetricsService } from "../src/metrics/metrics.service";
import { TicketStatsService } from "../src/metrics/ticket-stats.service";
import { noHostileParts } from "../src/threat/no-hostile-parts";
import { TicketBoard } from "../src/ticket/ticket-board";
import { FakeCreepRepository } from "./fake-creep.repository";

const game: GameMetrics = {
  bucket: 9500,
  cpuLimit: 20,
  creeps: 3,
  rooms: {
    W1N1: {
      rcl: 2,
      progress: 10,
      progressTotal: 45000,
      ticksToDowngrade: 7500,
      downgradeThreshold: 6000,
      energy: 300,
      energyCapacity: 550,
      storedEnergy: 1000,
      storedEnergyCapacity: 1_000_000,
      creepsHarvesting: 2,
      creepsDelivering: 1,
      creepsWaiting: 0,
      creepsTarget: 4,
      spawns: 1,
      hostiles: 0,
      hostileParts: noHostileParts(),
      sources: { src1: { energy: 1200, energyCapacity: 3000, slots: 3, reserved: 2 } },
    },
  },
};

const setup = (historySize: number) => {
  const writes: string[] = [];
  const actions = new ActionCounter();
  actions.record("move", -11);
  const service = new MetricsService(
    { read: () => game },
    { write: (content) => writes.push(content) },
    actions,
    new TicketStatsService(new TicketBoard(), new FakeCreepRepository()),
    historySize,
  );
  const lastTicks = (): unknown[] => {
    const last = writes[writes.length - 1];
    return last === undefined ? [] : (JSON.parse(last) as { ticks: unknown[] }).ticks; // test : format connu
  };
  return { service, writes, lastTicks };
};

describe("MetricsService.record", () => {
  it("publie le tick avec le CPU arrondi et l'état du jeu", () => {
    const { service, writes } = setup(30);

    service.record(42, {
      sections: { [ProfileSection.MemoryParse]: 1.23456, [ProfileSection.PurgeDeadCreeps]: 0.1 },
      total: 2.5,
    });

    expect(JSON.parse(writes[0] ?? "")).toEqual({
      v: 1,
      ticks: [
        {
          t: 42,
          cpu: { total: 2.5, sections: { "memory.parse": 1.23, "purge-dead-creeps": 0.1 } },
          actions: { "move:-11": 1 },
          tickets: {},
          ...game,
        },
      ],
    });
  });

  it("ne garde que les derniers ticks", () => {
    const { service, lastTicks } = setup(2);

    for (const t of [1, 2, 3]) {
      service.record(t, { sections: {}, total: 1 });
    }

    expect(lastTicks()).toMatchObject([{ t: 2 }, { t: 3 }]);
  });
});
