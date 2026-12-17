import type { SpawnState } from "../src/spawn/spawn-state";
import type { SpawnTicket } from "../src/ticket/ticket";

/** Par défaut : un spawn de W1N1 avec 300 d'énergie sur 300. */
export const spawnState = (spawnName: string, options: Partial<SpawnState> = {}): SpawnState => ({
  spawnName,
  roomName: options.roomName ?? "W1N1",
  energyAvailable: options.energyAvailable ?? 300,
  energyCapacity: options.energyCapacity ?? 300,
});

export const spawnTicket = (roomName: string, index = 0): SpawnTicket => ({
  id: `spawn:${roomName}:${String(index)}`,
  type: "spawn",
  priority: 4,
  roomName,
});
