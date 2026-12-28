import type { ControllerRepository } from "./controller.repository";
import type { OwnedController } from "./owned-controller";
import type { RoomRepository } from "./room.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class ControllerRepositoryImpl implements ControllerRepository {
  private readonly roomRepository: RoomRepository;

  constructor(roomRepository: RoomRepository) {
    this.roomRepository = roomRepository;
  }

  findOwned(): OwnedController[] {
    const controllers: OwnedController[] = [];
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const controller: StructureController | undefined = Game.rooms[roomName]?.controller;
      if (controller !== undefined) {
        controllers.push({
          id: controller.id,
          roomName,
          ticksToDowngrade: controller.ticksToDowngrade,
        });
      }
    }
    return controllers;
  }
}
