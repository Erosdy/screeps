import { AssignTicketsPhase } from "../assignment/assign-tickets.phase";
import { PurgeDeadCreepsPhase } from "../creep/purge-dead-creeps.phase";
import { WatchConfigPhase } from "../config/watch-config.phase";
import { RunCreepsPhase } from "../creep/run-creeps.phase";
import type { Phase } from "../kernel/phase";
import { PlanBuildingsPhase } from "../planning/plan-buildings.phase";
import { RunSpawnsPhase } from "../spawn/run-spawns.phase";
import { WatchThreatsPhase } from "../threat/watch-threats.phase";
import { PlanTicketsPhase } from "../ticket/plan-tickets.phase";
import type { Core } from "./core";
import type { Repositories } from "./repositories";
import type { Services } from "./services";
import type { Trees } from "./trees";

/** Les phases du tick, dans leur ordre d'exécution. */
export const createPhases = (
  core: Core,
  repositories: Repositories,
  services: Services,
  trees: Trees,
): Phase[] => {
  const { logger, ticketBoard } = core;
  const { creepRepository } = repositories;
  return [
    new WatchConfigPhase(services.configWatchService),
    new PurgeDeadCreepsPhase(creepRepository, logger),
    new WatchThreatsPhase(services.threatWatchService, core.now),
    new PlanBuildingsPhase(services.extensionPlannerService),
    new PlanTicketsPhase(services.needSources, services.ticketPlanner, creepRepository, ticketBoard),
    new AssignTicketsPhase(ticketBoard, services.assignerService),
    new RunSpawnsPhase(
      ticketBoard,
      services.spawnAssignerService,
      creepRepository,
      trees.spawnTree,
      repositories.spawnSettingsRepository,
    ),
    new RunCreepsPhase(ticketBoard, creepRepository, repositories.ticketTargetRepository, trees.creepTree),
  ];
};
