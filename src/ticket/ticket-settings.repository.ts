import type { TicketSettings } from "./ticket-settings";

/**
 * Réglages des tickets : défauts de `TicketConfig`, surchargés à chaud depuis la console, par
 * exemple `Memory.config = { ticket: { priority: { build: 4 } } }`.
 */
export interface TicketSettingsRepository {
  get(): TicketSettings;
}
