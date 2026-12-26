import type { TicketSettings } from "./ticket-settings";

/** Réglages des tickets par défaut, surchargeables à chaud par `Memory.config.ticket`. */
export const TicketConfig: TicketSettings = {
  priority: { upgrade: 1, build: 2, fill: 3, spawn: 4 },
  energyPerFillTicket: 50,
  energyPerBuildTicket: 50,
  maxCreepsPerSite: 3,
};
