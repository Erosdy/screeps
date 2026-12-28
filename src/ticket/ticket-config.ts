import type { TicketSettings } from "./ticket-settings";

/** Réglages des tickets par défaut, surchargeables à chaud par `Memory.config.ticket`. */
export const TicketConfig: TicketSettings = {
  priority: { upgrade: 1, build: 2, fill: 3, spawn: 4, urgentUpgrade: 5 },
  energyPerFillTicket: 50,
  energyPerBuildTicket: 50,
  maxCreepsPerSite: 3,
  // Au RCL 3, le safe mode est refusé sous 5 000 ticks : 1 000 de marge pour qu'un creep arrive.
  downgradeThreshold: 6000,
};
