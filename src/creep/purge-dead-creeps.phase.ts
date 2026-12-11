import type { Phase } from "../kernel/phase";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { CreepRepository } from "./creep.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = "purge-dead-creeps";

  private readonly creeps: CreepRepository;
  private readonly log: Logger;

  constructor(creeps: CreepRepository, log: Logger) {
    this.creeps = creeps;
    this.log = log;
  }

  run(): void {
    const purged = this.creeps.purgeDead();
    for (const creep of purged) {
      this.log.info(LogEvent.CreepPurged, { creep });
    }
  }
}
