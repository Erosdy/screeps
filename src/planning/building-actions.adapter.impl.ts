import type { Position } from "../map/position";
import type { BuildingActionsAdapter } from "./building-actions.adapter";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class BuildingActionsAdapterImpl implements BuildingActionsAdapter {
  placeSite(pos: Position, structureType: BuildableStructureConstant): ScreepsReturnCode {
    const room: Room | undefined = Game.rooms[pos.roomName];
    if (room === undefined) {
      return ERR_NOT_FOUND;
    }
    return room.createConstructionSite(pos.x, pos.y, structureType);
  }
}
