import type { Phase } from "../kernel/phase";
import type { CreepRepository } from "./creep.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = "purge-dead-creeps";

  private readonly creeps: CreepRepository;

  constructor(creeps: CreepRepository) {
    this.creeps = creeps;
  }

  run(): void {
    this.creeps.purgeDead();
  }
}
