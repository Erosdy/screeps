import { CreepActionsAdapterImpl } from "../creep/creep-actions.adapter.impl";
import { CreepRepositoryImpl } from "../creep/creep.repository.impl";
import { MetricsSegmentRepositoryImpl } from "../metrics/metrics-segment.repository.impl";
import { ConstructionSiteRepositoryImpl } from "../room/construction-site.repository.impl";
import { ControllerRepositoryImpl } from "../room/controller.repository.impl";
import { EnergyStructureRepositoryImpl } from "../room/energy-structure.repository.impl";
import { RoomRepositoryImpl } from "../room/room.repository.impl";
import { SourceRepositoryImpl } from "../room/source.repository.impl";
import { StructureRepositoryImpl } from "../room/structure.repository.impl";
import { SpawnActionsAdapterImpl } from "../spawn/spawn-actions.adapter.impl";
import { SpawnRepositoryImpl } from "../spawn/spawn.repository.impl";
import { ThreatRepositoryImpl } from "../threat/threat.repository.impl";
import { TicketTargetRepositoryImpl } from "../ticket/ticket-target.repository.impl";
import { GameMetricsRepositoryImpl } from "../metrics/game-metrics.repository.impl";

/** Segment lu par le collecteur (#7). */
const METRICS_SEGMENT_ID = 90;

/** Les repositories et adaptateurs : seuls à toucher `Game` et `Memory`. */
export const createRepositories = () => {
  const sourceRepository = new SourceRepositoryImpl();
  const threatRepository = new ThreatRepositoryImpl();
  return {
    constructionSiteRepository: new ConstructionSiteRepositoryImpl(),
    controllerRepository: new ControllerRepositoryImpl(),
    creepActionsAdapter: new CreepActionsAdapterImpl(),
    creepRepository: new CreepRepositoryImpl(),
    energyStructureRepository: new EnergyStructureRepositoryImpl(),
    gameMetricsRepository: new GameMetricsRepositoryImpl(sourceRepository, threatRepository),
    metricsSegmentRepository: new MetricsSegmentRepositoryImpl(METRICS_SEGMENT_ID),
    roomRepository: new RoomRepositoryImpl(),
    sourceRepository,
    spawnActionsAdapter: new SpawnActionsAdapterImpl(),
    spawnRepository: new SpawnRepositoryImpl(),
    structureRepository: new StructureRepositoryImpl(),
    threatRepository,
    ticketTargetRepository: new TicketTargetRepositoryImpl(),
  };
};
export type Repositories = ReturnType<typeof createRepositories>;
