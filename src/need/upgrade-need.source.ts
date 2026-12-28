import type { ControllerRepository } from "../room/controller.repository";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/** Un need upgrade par controller possédé : ce besoin ne s'épuise jamais. */
export class UpgradeNeedSource implements NeedSource {
  private readonly controllerRepository: ControllerRepository;

  constructor(controllerRepository: ControllerRepository) {
    this.controllerRepository = controllerRepository;
  }

  collect(): Need[] {
    return this.controllerRepository.findOwned().map((controller) => ({
      type: TicketType.Upgrade,
      targetId: controller.id,
      roomName: controller.roomName,
      ticksToDowngrade: controller.ticksToDowngrade,
    }));
  }
}
