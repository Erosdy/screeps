import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { CreepRepository } from "./creep.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = ProfileSection.PurgeDeadCreeps;

  private readonly creepRepository: CreepRepository;
  private readonly logger: Logger;

  constructor(creepRepository: CreepRepository, logger: Logger) {
    this.creepRepository = creepRepository;
    this.logger = logger;
  }

  run(): void {
    const purged: string[] = this.creepRepository.purgeDead();
    for (const creep of purged) {
      this.logger.info(LogEvent.CreepPurged, { creep });
    }
  }
}
