import type { CreepRepository } from "../creep/creep.repository";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
import { populationTarget } from "../spawn/population-target";
import type { SpawnSettings } from "../spawn/spawn-settings";
import type { SpawnSettingsRepository } from "../spawn/spawn-settings.repository";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/**
 * Un need spawn par room possédée sous sa population cible (ADR 0006), fixée par
 * `populationTarget` à partir des places pour récolter autour de ses sources.
 */
export class SpawnNeedSource implements NeedSource {
  private readonly sourceRepository: SourceRepository;
  private readonly creepRepository: CreepRepository;
  private readonly spawnSettingsRepository: SpawnSettingsRepository;

  constructor(
    sourceRepository: SourceRepository,
    creepRepository: CreepRepository,
    spawnSettingsRepository: SpawnSettingsRepository,
  ) {
    this.sourceRepository = sourceRepository;
    this.creepRepository = creepRepository;
    this.spawnSettingsRepository = spawnSettingsRepository;
  }

  collect(): Need[] {
    const slotsByRoom = new Map<string, number>();
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    for (const source of harvestSources) {
      const roomName = source.pos.roomName;
      slotsByRoom.set(roomName, (slotsByRoom.get(roomName) ?? 0) + source.slots);
    }

    const creepsByRoom: Map<string, number> = this.creepRepository.countByRoom();
    const spawnSettings: SpawnSettings = this.spawnSettingsRepository.get();
    const needs: Need[] = [];
    for (const [roomName, harvestSlots] of slotsByRoom) {
      const target: number = populationTarget(harvestSlots, spawnSettings);
      const missing = target - (creepsByRoom.get(roomName) ?? 0);
      if (missing > 0) {
        needs.push({ type: TicketType.Spawn, roomName, missing });
      }
    }
    return needs;
  }
}
