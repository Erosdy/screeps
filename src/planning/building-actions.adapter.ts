import type { Position } from "../map/position";

/** Pose des chantiers. Seul endroit de la planification qui agit sur `Game`. */
export interface BuildingActionsAdapter {
  /** Renvoie le code du jeu, `ERR_NOT_FOUND` si la room n'est plus visible. */
  placeSite(pos: Position, structureType: BuildableStructureConstant): ScreepsReturnCode;
}
