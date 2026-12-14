import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { CreepRepository } from "./creep.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = ProfileSection.PurgeDeadCreeps;

  private readonly creeps: CreepRepository;
  private readonly log: Logger;

  constructor(creeps: CreepRepository, log: Logger) {
    this.creeps = creeps;
    this.log = log;
  }

  run(): void {
    const purged: string[] = this.creeps.purgeDead();
    for (const creep of purged) {
      this.log.info(LogEvent.CreepPurged, { creep });
    }
  }
}
