import type { CreepActionsAdapter } from "../src/creep/creep-actions.adapter";
import type { Position } from "../src/map/position";

/** Enregistre les actions lancées et renvoie le code choisi par le test (`OK` par défaut). */
export class FakeCreepActionsAdapter implements CreepActionsAdapter {
  readonly calls: string[] = [];
  private readonly code: ScreepsReturnCode;

  constructor(code: ScreepsReturnCode = 0) {
    this.code = code;
  }

  moveTo(creepName: string, target: Position, range: number): ScreepsReturnCode {
    this.calls.push(`${creepName} move ${String(target.x)},${String(target.y)} range ${String(range)}`);
    return this.code;
  }

  harvest(creepName: string, sourceId: Id<Source>): ScreepsReturnCode {
    this.calls.push(`${creepName} harvest ${sourceId}`);
    return this.code;
  }

  transferEnergy(creepName: string, targetId: Id<StructureSpawn | StructureExtension>): ScreepsReturnCode {
    this.calls.push(`${creepName} transfer-energy ${targetId}`);
    return this.code;
  }

  build(creepName: string, siteId: Id<ConstructionSite>): ScreepsReturnCode {
    this.calls.push(`${creepName} build ${siteId}`);
    return this.code;
  }

  upgradeController(creepName: string, controllerId: Id<StructureController>): ScreepsReturnCode {
    this.calls.push(`${creepName} upgrade-controller ${controllerId}`);
    return this.code;
  }
}
