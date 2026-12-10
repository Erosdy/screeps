import { afterEach, describe, expect, it, vi } from "vitest";
import type { LogConfig } from "../src/log/log-config";
import { LogConfigRepositoryImpl } from "../src/log/log-config.repository.impl";

const defaults: LogConfig = { level: "info", maxLinesPerTick: 20, sinks: ["console"] };

describe("LogConfigRepositoryImpl.get", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renvoie les défauts sans surcharge dans Memory", () => {
    vi.stubGlobal("Memory", {});

    expect(new LogConfigRepositoryImpl(defaults).get()).toEqual(defaults);
  });

  it("applique les champs valides de Memory.log", () => {
    vi.stubGlobal("Memory", { log: { level: "debug", maxLinesPerTick: 50, sinks: [] } });

    expect(new LogConfigRepositoryImpl(defaults).get()).toEqual({
      level: "debug",
      maxLinesPerTick: 50,
      sinks: [],
    });
  });

  it("retombe sur le défaut pour chaque champ invalide", () => {
    vi.stubGlobal("Memory", { log: { level: "verbose", maxLinesPerTick: -1, sinks: ["console", "nope"] } });

    expect(new LogConfigRepositoryImpl(defaults).get()).toEqual(defaults);
  });

  it("ignore une surcharge qui n'est pas un objet", () => {
    vi.stubGlobal("Memory", { log: "debug" });

    expect(new LogConfigRepositoryImpl(defaults).get()).toEqual(defaults);
  });

  it("relit Memory à chaque appel", () => {
    const repository = new LogConfigRepositoryImpl(defaults);
    vi.stubGlobal("Memory", { log: { level: "warn" } });
    repository.get();

    vi.stubGlobal("Memory", { log: { level: "error" } });
    expect(repository.get().level).toBe("error");
  });
});
