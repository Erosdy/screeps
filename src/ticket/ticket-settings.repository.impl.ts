import { overrideNumber, overrideRecord, overrideSection } from "../config/override-fields";
import { TicketConfig } from "./ticket-config";
import type { TicketSettings } from "./ticket-settings";
import type { TicketSettingsRepository } from "./ticket-settings.repository";

const isAny = (): boolean => true;
const isPositive = (value: number): boolean => value > 0;
/** 0 est permis : aucun ticket upgrade ne devient urgent. */
const isNotNegative = (value: number): boolean => value >= 0;
const isCount = (value: number): boolean => Number.isInteger(value) && value >= 1;

/** Relit `Memory.config.ticket` à chaque appel. */
export class TicketSettingsRepositoryImpl implements TicketSettingsRepository {
  get(): TicketSettings {
    const section: Readonly<Record<string, unknown>> = overrideSection("ticket");
    const priority: Readonly<Record<string, unknown>> = overrideRecord(section, "priority");
    const defaults = TicketConfig.priority;
    return {
      priority: {
        upgrade: overrideNumber(priority, "upgrade", defaults.upgrade, isAny),
        build: overrideNumber(priority, "build", defaults.build, isAny),
        fill: overrideNumber(priority, "fill", defaults.fill, isAny),
        spawn: overrideNumber(priority, "spawn", defaults.spawn, isAny),
        urgentUpgrade: overrideNumber(priority, "urgentUpgrade", defaults.urgentUpgrade, isAny),
      },
      energyPerFillTicket: overrideNumber(
        section,
        "energyPerFillTicket",
        TicketConfig.energyPerFillTicket,
        isPositive,
      ),
      energyPerBuildTicket: overrideNumber(
        section,
        "energyPerBuildTicket",
        TicketConfig.energyPerBuildTicket,
        isPositive,
      ),
      maxCreepsPerSite: overrideNumber(section, "maxCreepsPerSite", TicketConfig.maxCreepsPerSite, isCount),
      downgradeThreshold: overrideNumber(
        section,
        "downgradeThreshold",
        TicketConfig.downgradeThreshold,
        isNotNegative,
      ),
    };
  }
}
