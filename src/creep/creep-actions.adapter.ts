import type { Position } from "../map/position";

/**
 * Les actions du jeu qu'un creep peut lancer. Seul endroit de l'exécution qui touche `Game` :
 * les nœuds du behaviour tree passent par ici, ce qui permet de les tester avec une doublure.
 * Chaque méthode renvoie le code du jeu, `ERR_NOT_FOUND` si le creep ou la cible n'existe plus.
 */
export interface CreepActionsAdapter {
  moveTo(creepName: string, target: Position, range: number): ScreepsReturnCode;
  harvest(creepName: string, sourceId: Id<Source>): ScreepsReturnCode;
  transferEnergy(creepName: string, targetId: Id<StructureSpawn | StructureExtension>): ScreepsReturnCode;
  build(creepName: string, siteId: Id<ConstructionSite>): ScreepsReturnCode;
  upgradeController(
    creepName: string,
    controllerId: Id<StructureController>,
  ): ScreepsReturnCode | ERR_ACCESS_DENIED;
}
