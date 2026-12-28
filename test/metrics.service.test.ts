import { describe, expect, it } from "vitest";
import { ProfileSection } from "../src/kernel/profile-section";
import type { GameMetrics } from "../src/metrics/game-metrics";
import { ActionCounter } from "../src/metrics/action-counter";
import { GameMetricsService } from "../src/metrics/game-metrics.service";
import { MetricsService } from "../src/metrics/metrics.service";
import { TicketStatsService } from "../src/metrics/ticket-stats.service";
import { SourceService } from "../src/room/source.service";
import { PopulationService } from "../src/spawn/population.service";
import { TicketBoard } from "../src/ticket/ticket-board";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";
import { FakeThreatRepository } from "./fake-threat.repository";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

const game: GameMetrics = { bucket: 9500, cpuLimit: 20, creeps: 3, rooms: {} };

/** Une colonie sans room : le détail des rooms est testé avec `GameMetricsService`. */
const gameMetricsServiceFor = (metrics: GameMetrics): GameMetricsService => {
  const sourceRepository = { findAll: () => [] };
  const creepRepository = new FakeCreepRepository();
  return new GameMetricsService(
    { read: () => ({ ...metrics, rooms: {}, sources: {} }) },
    sourceRepository,
    creepRepository,
    new FakeThreatRepository(),
    new FakeTicketSettingsRepository(),
    new PopulationService(sourceRepository, new FakeSpawnSettingsRepository()),
    new SourceService(sourceRepository, creepRepository, new FakeLogger()),
  );
};

const setup = (historySize: number) => {
  const writes: string[] = [];
  const actions = new ActionCounter();
  actions.record("move", -11);
  const service = new MetricsService(
    gameMetricsServiceFor(game),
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
