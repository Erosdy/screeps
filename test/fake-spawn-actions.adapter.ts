import type { SpawnActionsAdapter } from "../src/spawn/spawn-actions.adapter";

/** Enregistre les spawns lancés et renvoie le code choisi par le test (`OK` par défaut). */
export class FakeSpawnActionsAdapter implements SpawnActionsAdapter {
  readonly calls: string[] = [];
  private readonly code: ScreepsReturnCode;

  constructor(code: ScreepsReturnCode = 0) {
    this.code = code;
  }

  spawnCreep(spawnName: string, creepName: string, body: BodyPartConstant[]): ScreepsReturnCode {
    this.calls.push(`${spawnName} spawn ${creepName} ${body.join(",")}`);
    return this.code;
  }
}
