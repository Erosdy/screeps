import { CreepRepositoryImpl } from "./creep/creep.repository.impl";
import { PurgeDeadCreepsPhase } from "./creep/purge-dead-creeps.phase";
import { Kernel } from "./kernel/kernel";

// Composition root : tout le câblage se fait ici, une seule fois par global
// (au chargement du module, donc après chaque global reset).
const creepRepository = new CreepRepositoryImpl(
  () => Memory.creeps,
  () => Game.creeps,
);

const kernel = new Kernel([new PurgeDeadCreepsPhase(creepRepository)], (message) => {
  console.log(message);
});

console.log(`[global] reset au tick ${String(Game.time)}`);

export const loop = (): void => {
  kernel.tick();
};
