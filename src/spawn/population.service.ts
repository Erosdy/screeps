import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
import type { SpawnSettings } from "./spawn-settings";
import type { SpawnSettingsRepository } from "./spawn-settings.repository";

/** Combien de creeps il faut dans chaque room (ADR 0006). Seul endroit qui connaît cette règle. */
export class PopulationService {
  private readonly sourceRepository: SourceRepository;
  private readonly spawnSettingsRepository: SpawnSettingsRepository;

  constructor(sourceRepository: SourceRepository, spawnSettingsRepository: SpawnSettingsRepository) {
    this.sourceRepository = sourceRepository;
    this.spawnSettingsRepository = spawnSettingsRepository;
  }

  /**
   * Population cible de chaque room possédée qui a des sources : ses places pour récolter,
   * multipliées par `creepsPerSlot`.
   */
  targetByRoom(): Map<string, number> {
    const slotsByRoom = new Map<string, number>();
    const harvestSources: HarvestSource[] = this.sourceRepository.findAll();
    for (const source of harvestSources) {
      const roomName = source.pos.roomName;
      slotsByRoom.set(roomName, (slotsByRoom.get(roomName) ?? 0) + source.slots);
    }

    const spawnSettings: SpawnSettings = this.spawnSettingsRepository.get();
    const targetByRoom = new Map<string, number>();
    for (const [roomName, harvestSlots] of slotsByRoom) {
      targetByRoom.set(roomName, Math.ceil(harvestSlots * spawnSettings.creepsPerSlot));
    }
    return targetByRoom;
  }
}
