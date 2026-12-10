import type { Phase } from "../kernel/phase";
import type { CreepRepository } from "./creep.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = "purge-dead-creeps";

  constructor(private readonly creeps: CreepRepository) {}

  run(): void {
    this.creeps.purgeDead();
  }
}
