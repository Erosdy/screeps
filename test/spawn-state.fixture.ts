import type { SpawnState } from "../src/spawn/spawn-state";

/** Par défaut : un spawn de W1N1 avec 300 d'énergie sur 300. */
export const spawnState = (spawnName: string, options: Partial<SpawnState> = {}): SpawnState => ({
  spawnName,
  roomName: options.roomName ?? "W1N1",
  energyAvailable: options.energyAvailable ?? 300,
  energyCapacity: options.energyCapacity ?? 300,
});
