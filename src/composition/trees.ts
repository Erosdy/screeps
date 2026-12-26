import { buildCreepTree } from "../creep/creep-tree";
import { buildSpawnTree } from "../spawn/spawn-tree";
import type { Core } from "./core";
import type { Repositories } from "./repositories";
import type { Services } from "./services";

/** Les behaviour trees, sans état : construits une fois, réévalués à chaque tick. */
export const createTrees = (core: Core, repositories: Repositories, services: Services) => ({
  creepTree: buildCreepTree(
    services.workCycleService,
    services.sourceService,
    repositories.creepActionsAdapter,
    services.actionReporter,
  ),
  spawnTree: buildSpawnTree(repositories.spawnActionsAdapter, core.logger, core.actionCounter, core.now),
});
export type Trees = ReturnType<typeof createTrees>;
