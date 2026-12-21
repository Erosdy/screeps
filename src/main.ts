import { AssignTicketsPhase } from "./assignment/assign-tickets.phase";
import { AssignerService } from "./assignment/assigner.service";
import { ActionReporter } from "./creep/action-reporter";
import { CreepActionsAdapterImpl } from "./creep/creep-actions.adapter.impl";
import { buildCreepTree } from "./creep/creep-tree";
import { CreepRepositoryImpl } from "./creep/creep.repository.impl";
import { PurgeDeadCreepsPhase } from "./creep/purge-dead-creeps.phase";
import { RunCreepsPhase } from "./creep/run-creeps.phase";
import { WorkCycleService } from "./creep/work-cycle.service";
import { CpuClockImpl } from "./kernel/cpu-clock.impl";
import { Kernel } from "./kernel/kernel";
import { MemoryAdapter } from "./kernel/memory.adapter";
import { ProfileSection } from "./kernel/profile-section";
import type { TickProfile } from "./kernel/tick-profile";
import { TickProfiler } from "./kernel/tick-profiler";
import { ConsoleLogSink } from "./log/console.log-sink";
import type { LogConfig } from "./log/log-config";
import { LogEvent } from "./log/log-event";
import { LogConfigRepositoryImpl } from "./log/log-config.repository.impl";
import { LogWriter } from "./log/log-writer";
import { LoggerImpl } from "./log/logger.impl";
import { ActionCounter } from "./metrics/action-counter";
import { GameMetricsRepositoryImpl } from "./metrics/game-metrics.repository.impl";
import { MetricsSegmentRepositoryImpl } from "./metrics/metrics-segment.repository.impl";
import { MetricsService } from "./metrics/metrics.service";
import { TicketStatsService } from "./metrics/ticket-stats.service";
import { BuildNeedSource } from "./need/build-need.source";
import { FillNeedSource } from "./need/fill-need.source";
import { SpawnNeedSource } from "./need/spawn-need.source";
import { UpgradeNeedSource } from "./need/upgrade-need.source";
import { ConstructionSiteRepositoryImpl } from "./room/construction-site.repository.impl";
import { ControllerRepositoryImpl } from "./room/controller.repository.impl";
import { EnergyStructureRepositoryImpl } from "./room/energy-structure.repository.impl";
import { RoomRepositoryImpl } from "./room/room.repository.impl";
import { SourceRepositoryImpl } from "./room/source.repository.impl";
import { StructureRepositoryImpl } from "./room/structure.repository.impl";
import { SourceService } from "./room/source.service";
import { TicketTargetRepositoryImpl } from "./ticket/ticket-target.repository.impl";
import { PlanTicketsPhase } from "./ticket/plan-tickets.phase";
import { TicketBoard } from "./ticket/ticket-board";
import { TicketPlanner } from "./ticket/ticket-planner.service";
import { BuildTicketSplitter } from "./ticket/build-ticket.splitter";
import { FillTicketSplitter } from "./ticket/fill-ticket.splitter";
import { SpawnTicketSplitter } from "./ticket/spawn-ticket.splitter";
import { SpawnActionsAdapterImpl } from "./spawn/spawn-actions.adapter.impl";
import { SpawnAssignerService } from "./spawn/spawn-assigner.service";
import { SpawnRepositoryImpl } from "./spawn/spawn.repository.impl";
import { buildSpawnTree } from "./spawn/spawn-tree";
import { RunSpawnsPhase } from "./spawn/run-spawns.phase";
import { LossService } from "./threat/loss.service";
import { ThreatRepositoryImpl } from "./threat/threat.repository.impl";
import { ThreatWatchService } from "./threat/threat-watch.service";
import { WatchThreatsPhase } from "./threat/watch-threats.phase";
import { UpgradeTicketSplitter } from "./ticket/upgrade-ticket.splitter";

// Composition root : tout le câblage se fait ici, une seule fois par global
// (au chargement du module, donc après chaque global reset).
// Rien ici ne lit `Memory` : son parse doit rester mesurable dans la boucle.
const defaultLogConfig: LogConfig = { level: "info", maxLinesPerTick: 20, sinks: ["console"] };
const logConfigRepository = new LogConfigRepositoryImpl(defaultLogConfig);
const logWriter = new LogWriter({ console: new ConsoleLogSink() }, defaultLogConfig);
const logger = new LoggerImpl(logWriter);

const profiler = new TickProfiler(new CpuClockImpl());
const memory = new MemoryAdapter();

const creepRepository = new CreepRepositoryImpl();
const sourceRepository = new SourceRepositoryImpl();
const spawnRepository = new SpawnRepositoryImpl();
const roomRepository = new RoomRepositoryImpl();
const threatRepository = new ThreatRepositoryImpl();

// Résultats des actions du tick, vidés par les métriques en fin de tick.
const actionCounter = new ActionCounter();

const ticketBoard = new TicketBoard();
const needSources = [
  new FillNeedSource(new EnergyStructureRepositoryImpl()),
  new BuildNeedSource(new ConstructionSiteRepositoryImpl()),
  new UpgradeNeedSource(new ControllerRepositoryImpl()),
  new SpawnNeedSource(sourceRepository, creepRepository),
];
const ticketPlanner = new TicketPlanner(
  new FillTicketSplitter(),
  new BuildTicketSplitter(),
  new UpgradeTicketSplitter(),
  new SpawnTicketSplitter(),
);

// Segment 90 : lu par l'outil externe (#7). 30 ticks d'historique, environ 1 min 30 de jeu.
const metrics = new MetricsService(
  new GameMetricsRepositoryImpl(sourceRepository, threatRepository),
  new MetricsSegmentRepositoryImpl(90),
  actionCounter,
  new TicketStatsService(ticketBoard, creepRepository),
  30,
);

const ticketTargetRepository = new TicketTargetRepositoryImpl();
const assigner = new AssignerService(creepRepository, ticketTargetRepository, logger);
const sourceService = new SourceService(sourceRepository, creepRepository, logger);
const creepTree = buildCreepTree(
  new WorkCycleService(creepRepository, sourceService, assigner, logger),
  sourceService,
  new CreepActionsAdapterImpl(),
  new ActionReporter(logger, actionCounter),
);
const spawnTree = buildSpawnTree(new SpawnActionsAdapterImpl(), logger, actionCounter, () => Game.time);

const kernel = new Kernel(
  [
    new PurgeDeadCreepsPhase(creepRepository, logger),
    new WatchThreatsPhase(
      new ThreatWatchService(
        roomRepository,
        threatRepository,
        new LossService(threatRepository, creepRepository, new StructureRepositoryImpl()),
        creepRepository,
        spawnRepository,
        logger,
      ),
      () => Game.time,
    ),
    new PlanTicketsPhase(needSources, ticketPlanner, creepRepository, ticketBoard),
    new AssignTicketsPhase(ticketBoard, assigner),
    new RunSpawnsPhase(ticketBoard, new SpawnAssignerService(spawnRepository), creepRepository, spawnTree),
    new RunCreepsPhase(ticketBoard, creepRepository, ticketTargetRepository, creepTree),
  ],
  profiler,
  logger,
);

let firstTick = true;

// Hors du Kernel car il faut le profil complet du tick ; une erreur ici ne doit pas tuer la boucle.
const recordMetrics = (): void => {
  const profile: TickProfile | undefined = profiler.lastTick();
  if (profile === undefined) {
    return;
  }
  try {
    metrics.record(Game.time, profile);
  } catch (error: unknown) {
    logger.error(LogEvent.MetricsFailed, {
      err: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }
};

export const loop = (): void => {
  profiler.beginTick();
  profiler.measure(ProfileSection.MemoryParse, () => {
    memory.parse();
  });
  logWriter.beginTick(Game.time, logConfigRepository.get());
  if (firstTick) {
    firstTick = false;
    logger.info(LogEvent.GlobalReset, { build: __BUILD__ });
  }
  kernel.tick();
  profiler.endTick();
  recordMetrics();
  logWriter.endTick();
};
