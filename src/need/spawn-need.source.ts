import type { CreepRepository } from "../creep/creep.repository";
import type { PopulationService } from "../spawn/population.service";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/** Un need spawn par room possédée sous sa population cible (ADR 0006), fixée par `PopulationService`. */
export class SpawnNeedSource implements NeedSource {
  private readonly populationService: PopulationService;
  private readonly creepRepository: CreepRepository;

  constructor(populationService: PopulationService, creepRepository: CreepRepository) {
    this.populationService = populationService;
    this.creepRepository = creepRepository;
  }

  collect(): Need[] {
    const targetByRoom: Map<string, number> = this.populationService.targetByRoom();
    const creepsByRoom: Map<string, number> = this.creepRepository.countByRoom();
    const needs: Need[] = [];
    for (const [roomName, target] of targetByRoom) {
      const missing = target - (creepsByRoom.get(roomName) ?? 0);
      if (missing > 0) {
        needs.push({ type: TicketType.Spawn, roomName, missing });
      }
    }
    return needs;
  }
}
