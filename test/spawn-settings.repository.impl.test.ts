import { afterEach, describe, expect, it, vi } from "vitest";
import { SpawnConfig } from "../src/spawn/spawn-config";
import { SpawnSettingsRepositoryImpl } from "../src/spawn/spawn-settings.repository.impl";

describe("SpawnSettingsRepositoryImpl.get", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renvoie les défauts sans Memory.config", () => {
    vi.stubGlobal("Memory", {});

    expect(new SpawnSettingsRepositoryImpl().get()).toEqual(SpawnConfig);
  });

  it("applique les champs valides de Memory.config.spawn", () => {
    vi.stubGlobal("Memory", {
      config: {
        spawn: {
          creepsPerSlot: 1.5,
          recoveryBelowCreeps: 3,
          workerPattern: ["work", "move"],
          maxPatterns: 5,
        },
      },
    });

    expect(new SpawnSettingsRepositoryImpl().get()).toEqual({
      creepsPerSlot: 1.5,
      recoveryBelowCreeps: 3,
      workerPattern: ["work", "move"],
      maxPatterns: 5,
    });
  });

  it("retombe sur le défaut pour chaque champ invalide", () => {
    vi.stubGlobal("Memory", {
      config: {
        spawn: { creepsPerSlot: 0, recoveryBelowCreeps: 1.5, workerPattern: ["wings"], maxPatterns: "8" },
      },
    });

    expect(new SpawnSettingsRepositoryImpl().get()).toEqual(SpawnConfig);
  });

  it("relit Memory à chaque appel", () => {
    const repository = new SpawnSettingsRepositoryImpl();
    vi.stubGlobal("Memory", { config: { spawn: { creepsPerSlot: 2 } } });
    repository.get();

    vi.stubGlobal("Memory", { config: { spawn: { creepsPerSlot: 3 } } });
    expect(repository.get().creepsPerSlot).toBe(3);
  });
});
