import type { Phase } from "../kernel/phase";
import type { CreepMemoryRepository } from "./creep-memory.repository";

export class PurgeDeadCreepsPhase implements Phase {
  readonly name = "purge-dead-creeps";

  constructor(private readonly creeps: CreepMemoryRepository) {}

  run(): void {
    this.creeps.purgeDead();
  }
}
