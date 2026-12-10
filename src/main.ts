import { MemoryCreepRepository } from "./creep/creep-memory.repository";
import { PurgeDeadCreepsPhase } from "./creep/purge-dead-creeps.phase";
import { Kernel } from "./kernel/kernel";

// Composition root : tout le câblage se fait ici, une seule fois par global
// (au chargement du module, donc après chaque global reset).
const creepMemory = new MemoryCreepRepository(
  () => Memory.creeps,
  () => Game.creeps,
);

const kernel = new Kernel([new PurgeDeadCreepsPhase(creepMemory)], (message) => {
  console.log(message);
});

console.log(`[global] reset au tick ${String(Game.time)}`);

export const loop = (): void => {
  kernel.tick();
};
