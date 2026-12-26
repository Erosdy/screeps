import type { SpawnSettings } from "./spawn-settings";

/**
 * Réglages du spawn : défauts de `SpawnConfig`, surchargés à chaud depuis la console, par
 * exemple `Memory.config = { spawn: { creepsPerSlot: 1.5 } }`.
 */
export interface SpawnSettingsRepository {
  get(): SpawnSettings;
}
