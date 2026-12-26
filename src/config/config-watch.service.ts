import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import { SpawnConfig } from "../spawn/spawn-config";
import type { SpawnSettingsRepository } from "../spawn/spawn-settings.repository";
import { TicketConfig } from "../ticket/ticket-config";
import type { TicketSettingsRepository } from "../ticket/ticket-settings.repository";

/** Réglages mis à plat, `spawn.creepsPerSlot` → `"1.5"`, pour les comparer clé par clé. */
const flatten = (prefix: string, value: unknown, into: Map<string, string>): void => {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const entries: [string, unknown][] = Object.entries(value);
    for (const [key, child] of entries) {
      flatten(`${prefix}.${key}`, child, into);
    }
    return;
  }
  into.set(prefix, JSON.stringify(value));
};

const flattenSettings = (spawn: unknown, ticket: unknown): Map<string, string> => {
  const flat = new Map<string, string>();
  flatten("spawn", spawn, flat);
  flatten("ticket", ticket, flat);
  return flat;
};

/**
 * Journalise chaque réglage qui change via `Memory.config`, pour relier une courbe qui bouge
 * à la valeur qu'on vient de tester. Part des valeurs par défaut : après un global reset, les
 * surcharges encore actives sont loggées une fois.
 */
export class ConfigWatchService {
  private readonly spawnSettingsRepository: SpawnSettingsRepository;
  private readonly ticketSettingsRepository: TicketSettingsRepository;
  private readonly logger: Logger;
  private previous: Map<string, string> = flattenSettings(SpawnConfig, TicketConfig);

  constructor(
    spawnSettingsRepository: SpawnSettingsRepository,
    ticketSettingsRepository: TicketSettingsRepository,
    logger: Logger,
  ) {
    this.spawnSettingsRepository = spawnSettingsRepository;
    this.ticketSettingsRepository = ticketSettingsRepository;
    this.logger = logger;
  }

  watch(): void {
    const current: Map<string, string> = flattenSettings(
      this.spawnSettingsRepository.get(),
      this.ticketSettingsRepository.get(),
    );
    for (const [key, value] of current) {
      const previousValue: string | undefined = this.previous.get(key);
      if (previousValue !== value) {
        this.logger.info(LogEvent.ConfigChanged, { key, from: previousValue, to: value });
      }
    }
    this.previous = current;
  }
}
