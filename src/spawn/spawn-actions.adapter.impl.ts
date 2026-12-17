import type { SpawnActionsAdapter } from "./spawn-actions.adapter";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class SpawnActionsAdapterImpl implements SpawnActionsAdapter {
  spawnCreep(spawnName: string, creepName: string, body: BodyPartConstant[]): ScreepsReturnCode {
    const spawn: StructureSpawn | undefined = Game.spawns[spawnName];
    if (spawn === undefined) {
      return ERR_NOT_FOUND;
    }
    return spawn.spawnCreep(body, creepName);
  }
}
