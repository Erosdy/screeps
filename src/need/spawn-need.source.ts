import type { CreepRepository } from "../creep/creep.repository";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
import { SpawnConfig } from "../spawn/spawn-config";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/**
 * Un need spawn par room possédée sous sa population cible (ADR 0006), fixée par
 * `SpawnConfig.populationTarget` à partir des places pour récolter autour de ses sources.
 */
export class SpawnNeedSource implements NeedSource {
  private readonly sourceRepository: SourceRepository;
  private readonly creepRepository: CreepRepository;

  constructor(sourceRepository: SourceRepository, creepRepository: CreepRepository) {
    this.sourceRepository = sourceRepository;
    this.creepRepository = creepRepository;
  }

  collect(): Need[] {
    const slotsByRoom = new Map<string, number>();
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    for (const source of harvestSources) {
      const roomName = source.pos.roomName;
      slotsByRoom.set(roomName, (slotsByRoom.get(roomName) ?? 0) + source.slots);
    }

    const creepsByRoom: Map<string, number> = this.creepRepository.countByRoom();
    const needs: Need[] = [];
    for (const [roomName, harvestSlots] of slotsByRoom) {
      const target: number = SpawnConfig.populationTarget({ harvestSlots });
      const missing = target - (creepsByRoom.get(roomName) ?? 0);
      if (missing > 0) {
        needs.push({ type: TicketType.Spawn, roomName, missing });
      }
    }
    return needs;
  }
}
