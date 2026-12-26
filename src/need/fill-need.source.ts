import type { EnergyStructure } from "../room/energy-structure";
import type { EnergyStructureRepository } from "../room/energy-structure.repository";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/** Un need fill par spawn ou extension qui n'est pas plein. */
export class FillNeedSource implements NeedSource {
  private readonly energyStructureRepository: EnergyStructureRepository;

  constructor(energyStructureRepository: EnergyStructureRepository) {
    this.energyStructureRepository = energyStructureRepository;
  }

  collect(): Need[] {
    const needs: Need[] = [];
    const structures: EnergyStructure[] = this.energyStructureRepository.findAll();
    for (const structure of structures) {
      if (structure.missing > 0) {
        needs.push({
          type: TicketType.Fill,
          targetId: structure.id,
          roomName: structure.roomName,
          missing: structure.missing,
        });
      }
    }
    return needs;
  }
}
