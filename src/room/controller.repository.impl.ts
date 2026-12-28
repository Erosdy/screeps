import type { ControllerRepository } from "./controller.repository";
import type { OwnedController } from "./owned-controller";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class ControllerRepositoryImpl implements ControllerRepository {
  findOwned(): OwnedController[] {
    const controllers: OwnedController[] = [];
    const rooms: Room[] = Object.values(Game.rooms);
    for (const room of rooms) {
      const controller: StructureController | undefined = room.controller;
      if (controller?.my === true) {
        controllers.push({
          id: controller.id,
          roomName: room.name,
          ticksToDowngrade: controller.ticksToDowngrade,
        });
      }
    }
    return controllers;
  }
}
