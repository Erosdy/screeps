import type { SpawnRepository } from "./spawn.repository";
import type { SpawnState } from "./spawn-state";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class SpawnRepositoryImpl implements SpawnRepository {
  findFree(): SpawnState[] {
    const spawns: StructureSpawn[] = Object.values(Game.spawns);
    const free: StructureSpawn[] = spawns.filter((spawn) => spawn.spawning === null);
    return free.map((spawn) => ({
      spawnName: spawn.name,
      roomName: spawn.room.name,
      energyAvailable: spawn.room.energyAvailable,
      energyCapacity: spawn.room.energyCapacityAvailable,
    }));
  }

  count(): number {
    return Object.keys(Game.spawns).length;
  }
}
