import { describe, expect, it } from "vitest";
import { ConfigWatchService } from "../src/config/config-watch.service";
import { FakeLogger } from "./fake-logger";
import { FakeSpawnSettingsRepository } from "./fake-spawn-settings.repository";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

describe("ConfigWatchService", () => {
  it("ne logge rien tant que les réglages sont ceux par défaut", () => {
    const logger = new FakeLogger();
    const watcher = new ConfigWatchService(
      new FakeSpawnSettingsRepository(),
      new FakeTicketSettingsRepository(),
      logger,
    );

    watcher.watch();
    watcher.watch();

    expect(logger.events).toEqual([]);
  });

  it("logge chaque réglage changé une seule fois, avec l'ancienne et la nouvelle valeur", () => {
    const logger = new FakeLogger();
    const spawnSettingsRepository = new FakeSpawnSettingsRepository();
    const ticketSettingsRepository = new FakeTicketSettingsRepository();
    const watcher = new ConfigWatchService(spawnSettingsRepository, ticketSettingsRepository, logger);

    spawnSettingsRepository.settings = { ...spawnSettingsRepository.settings, creepsPerSlot: 1.5 };
    ticketSettingsRepository.settings = {
      ...ticketSettingsRepository.settings,
      priority: { ...ticketSettingsRepository.settings.priority, build: 4 },
    };
    watcher.watch();
    watcher.watch();

    expect(logger.events).toEqual([
      {
        level: "info",
        event: "config.changed",
        fields: { key: "spawn.creepsPerSlot", from: "1", to: "1.5" },
      },
      {
        level: "info",
        event: "config.changed",
        fields: { key: "ticket.priority.build", from: "2", to: "4" },
      },
    ]);
  });
});
