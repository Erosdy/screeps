import { SpawnConfig } from "../src/spawn/spawn-config";
import type { SpawnSettings } from "../src/spawn/spawn-settings";
import type { SpawnSettingsRepository } from "../src/spawn/spawn-settings.repository";

/** Réglages du spawn par défaut, remplaçables dans un test. */
export class FakeSpawnSettingsRepository implements SpawnSettingsRepository {
  settings: SpawnSettings;

  constructor(settings: Partial<SpawnSettings> = {}) {
    this.settings = { ...SpawnConfig, ...settings };
  }

  get(): SpawnSettings {
    return this.settings;
  }
}
