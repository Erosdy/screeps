import type { Position } from "../map/position";
import type { CreepActionsAdapter } from "./creep-actions.adapter";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class CreepActionsAdapterImpl implements CreepActionsAdapter {
  moveTo(creepName: string, target: Position, range: number): ScreepsReturnCode {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep === undefined) {
      return ERR_NOT_FOUND;
    }
    return creep.moveTo(new RoomPosition(target.x, target.y, target.roomName), { range });
  }

  harvest(creepName: string, sourceId: Id<Source>): ScreepsReturnCode {
    const creep: Creep | undefined = Game.creeps[creepName];
    const source: Source | null = Game.getObjectById(sourceId);
    if (creep === undefined || source === null) {
      return ERR_NOT_FOUND;
    }
    return creep.harvest(source);
  }

  transferEnergy(creepName: string, targetId: Id<StructureSpawn | StructureExtension>): ScreepsReturnCode {
    const creep: Creep | undefined = Game.creeps[creepName];
    const target: StructureSpawn | StructureExtension | null = Game.getObjectById(targetId);
    if (creep === undefined || target === null) {
      return ERR_NOT_FOUND;
    }
    return creep.transfer(target, RESOURCE_ENERGY);
  }

  build(creepName: string, siteId: Id<ConstructionSite>): ScreepsReturnCode {
    const creep: Creep | undefined = Game.creeps[creepName];
    const site: ConstructionSite | null = Game.getObjectById(siteId);
    if (creep === undefined || site === null) {
      return ERR_NOT_FOUND;
    }
    return creep.build(site);
  }

  upgradeController(
    creepName: string,
    controllerId: Id<StructureController>,
  ): ScreepsReturnCode | ERR_ACCESS_DENIED {
    const creep: Creep | undefined = Game.creeps[creepName];
    const controller: StructureController | null = Game.getObjectById(controllerId);
    if (creep === undefined || controller === null) {
      return ERR_NOT_FOUND;
    }
    return creep.upgradeController(controller);
  }
}
