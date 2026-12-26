import { TicketConfig } from "../src/ticket/ticket-config";
import type { TicketSettings } from "../src/ticket/ticket-settings";
import type { TicketSettingsRepository } from "../src/ticket/ticket-settings.repository";

/** Réglages des tickets par défaut, remplaçables dans un test. */
export class FakeTicketSettingsRepository implements TicketSettingsRepository {
  settings: TicketSettings;

  constructor(settings: Partial<TicketSettings> = {}) {
    this.settings = { ...TicketConfig, ...settings };
  }

  get(): TicketSettings {
    return this.settings;
  }
}
