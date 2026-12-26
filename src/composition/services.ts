import { AssignerService } from "../assignment/assigner.service";
import { ActionReporter } from "../creep/action-reporter";
import { WorkCycleService } from "../creep/work-cycle.service";
import { MetricsService } from "../metrics/metrics.service";
import { TicketStatsService } from "../metrics/ticket-stats.service";
import { BuildNeedSource } from "../need/build-need.source";
import { FillNeedSource } from "../need/fill-need.source";
import type { NeedSource } from "../need/need-source";
import { SpawnNeedSource } from "../need/spawn-need.source";
import { UpgradeNeedSource } from "../need/upgrade-need.source";
import { SourceService } from "../room/source.service";
import { SpawnAssignerService } from "../spawn/spawn-assigner.service";
import { LossService } from "../threat/loss.service";
import { ThreatWatchService } from "../threat/threat-watch.service";
import { BuildTicketSplitter } from "../ticket/build-ticket.splitter";
import { FillTicketSplitter } from "../ticket/fill-ticket.splitter";
import { SpawnTicketSplitter } from "../ticket/spawn-ticket.splitter";
import { TicketPlanner } from "../ticket/ticket-planner.service";
import { UpgradeTicketSplitter } from "../ticket/upgrade-ticket.splitter";
import type { Core } from "./core";
import type { Repositories } from "./repositories";

/** 30 ticks d'historique dans le segment des métriques, environ 1 min 30 de jeu. */
const METRICS_HISTORY_SIZE = 30;

/** Les services : la logique métier, sans jamais toucher `Game` ni `Memory`. */
export const createServices = (core: Core, repositories: Repositories) => {
  const { logger, actionCounter, ticketBoard } = core;
  const { creepRepository, sourceRepository, threatRepository } = repositories;

  const needSources: NeedSource[] = [
    new FillNeedSource(repositories.energyStructureRepository),
    new BuildNeedSource(repositories.constructionSiteRepository),
    new UpgradeNeedSource(repositories.controllerRepository),
    new SpawnNeedSource(sourceRepository, creepRepository),
  ];
  const ticketPlanner = new TicketPlanner(
    new FillTicketSplitter(),
    new BuildTicketSplitter(),
    new UpgradeTicketSplitter(),
    new SpawnTicketSplitter(),
  );
  const assignerService = new AssignerService(creepRepository, repositories.ticketTargetRepository, logger);
  const sourceService = new SourceService(sourceRepository, creepRepository, logger);
  const workCycleService = new WorkCycleService(creepRepository, sourceService, assignerService, logger);
  const spawnAssignerService = new SpawnAssignerService(repositories.spawnRepository);
  const lossService = new LossService(threatRepository, creepRepository, repositories.structureRepository);
  const threatWatchService = new ThreatWatchService(
    repositories.roomRepository,
    threatRepository,
    lossService,
    creepRepository,
    repositories.spawnRepository,
    logger,
  );
  const ticketStatsService = new TicketStatsService(ticketBoard, creepRepository);
  const metricsService = new MetricsService(
    repositories.gameMetricsRepository,
    repositories.metricsSegmentRepository,
    actionCounter,
    ticketStatsService,
    METRICS_HISTORY_SIZE,
  );
  const actionReporter = new ActionReporter(logger, actionCounter);

  return {
    actionReporter,
    assignerService,
    metricsService,
    needSources,
    sourceService,
    spawnAssignerService,
    threatWatchService,
    ticketPlanner,
    workCycleService,
  };
};
export type Services = ReturnType<typeof createServices>;
