import { afterEach, describe, expect, it, vi } from "vitest";
import { TicketConfig } from "../src/ticket/ticket-config";
import { TicketSettingsRepositoryImpl } from "../src/ticket/ticket-settings.repository.impl";

describe("TicketSettingsRepositoryImpl.get", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renvoie les défauts quand Memory.config n'est pas un objet", () => {
    vi.stubGlobal("Memory", { config: "fast" });

    expect(new TicketSettingsRepositoryImpl().get()).toEqual(TicketConfig);
  });

  it("surcharge une priorité seule et garde les autres", () => {
    vi.stubGlobal("Memory", { config: { ticket: { priority: { build: 4 }, maxCreepsPerSite: 5 } } });

    expect(new TicketSettingsRepositoryImpl().get()).toEqual({
      ...TicketConfig,
      priority: { ...TicketConfig.priority, build: 4 },
      maxCreepsPerSite: 5,
    });
  });

  it("surcharge le seuil du controller et sa priorité, 0 compris", () => {
    vi.stubGlobal("Memory", {
      config: { ticket: { priority: { urgentUpgrade: 2 }, downgradeThreshold: 0 } },
    });

    expect(new TicketSettingsRepositoryImpl().get()).toEqual({
      ...TicketConfig,
      priority: { ...TicketConfig.priority, urgentUpgrade: 2 },
      downgradeThreshold: 0,
    });
  });

  it("retombe sur le défaut pour chaque champ invalide", () => {
    vi.stubGlobal("Memory", {
      config: {
        ticket: {
          priority: { fill: "high" },
          energyPerFillTicket: -50,
          maxCreepsPerSite: 0,
          downgradeThreshold: -1,
        },
      },
    });

    expect(new TicketSettingsRepositoryImpl().get()).toEqual(TicketConfig);
  });
});
