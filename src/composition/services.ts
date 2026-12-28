import { AssignerService } from "../assignment/assigner.service";
import { ConfigWatchService } from "../config/config-watch.service";
import { ActionReporter } from "../creep/action-reporter";
import { WorkCycleService } from "../creep/work-cycle.service";
import { GameMetricsService } from "../metrics/game-metrics.service";
import { MetricsConfig } from "../metrics/metrics-config";
import { MetricsService } from "../metrics/metrics.service";
import { TicketStatsService } from "../metrics/ticket-stats.service";
import { BuildNeedSource } from "../need/build-need.source";
import { FillNeedSource } from "../need/fill-need.source";
import type { NeedSource } from "../need/need-source";
import { SpawnNeedSource } from "../need/spawn-need.source";
import { UpgradeNeedSource } from "../need/upgrade-need.source";
import { SourceService } from "../room/source.service";
import { PopulationService } from "../spawn/population.service";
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

/** Les services : la logique métier, sans jamais toucher `Game` ni `Memory`. */
export const createServices = (core: Core, repositories: Repositories) => {
  const { logger, actionCounter, ticketBoard } = core;
  const {
    creepRepository,
    sourceRepository,
    threatRepository,
    spawnSettingsRepository,
    ticketSettingsRepository,
  } = repositories;

  const populationService = new PopulationService(sourceRepository, spawnSettingsRepository);
  const needSources: NeedSource[] = [
    new FillNeedSource(repositories.energyStructureRepository),
    new BuildNeedSource(repositories.constructionSiteRepository),
    new UpgradeNeedSource(repositories.controllerRepository),
    new SpawnNeedSource(populationService, creepRepository),
  ];
  const ticketPlanner = new TicketPlanner(
    new FillTicketSplitter(ticketSettingsRepository),
    new BuildTicketSplitter(ticketSettingsRepository),
    new UpgradeTicketSplitter(ticketSettingsRepository),
    new SpawnTicketSplitter(ticketSettingsRepository),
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
  const gameMetricsService = new GameMetricsService(
    repositories.gameStateRepository,
    sourceRepository,
    creepRepository,
    threatRepository,
    ticketSettingsRepository,
    populationService,
    sourceService,
  );
  const metricsService = new MetricsService(
    gameMetricsService,
    repositories.metricsSegmentRepository,
    actionCounter,
    ticketStatsService,
    MetricsConfig.historySize,
  );
  const actionReporter = new ActionReporter(logger, actionCounter);
  const configWatchService = new ConfigWatchService(
    spawnSettingsRepository,
    ticketSettingsRepository,
    logger,
  );

  return {
    actionReporter,
    assignerService,
    configWatchService,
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
