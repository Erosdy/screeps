import { CreepActionsAdapterImpl } from "../creep/creep-actions.adapter.impl";
import { CreepRepositoryImpl } from "../creep/creep.repository.impl";
import { MetricsConfig } from "../metrics/metrics-config";
import { MetricsSegmentRepositoryImpl } from "../metrics/metrics-segment.repository.impl";
import { ConstructionSiteRepositoryImpl } from "../room/construction-site.repository.impl";
import { ControllerRepositoryImpl } from "../room/controller.repository.impl";
import { EnergyStructureRepositoryImpl } from "../room/energy-structure.repository.impl";
import { RoomRepositoryImpl } from "../room/room.repository.impl";
import { SourceRepositoryImpl } from "../room/source.repository.impl";
import { StructureRepositoryImpl } from "../room/structure.repository.impl";
import { SpawnActionsAdapterImpl } from "../spawn/spawn-actions.adapter.impl";
import { SpawnRepositoryImpl } from "../spawn/spawn.repository.impl";
import { SpawnSettingsRepositoryImpl } from "../spawn/spawn-settings.repository.impl";
import { TicketSettingsRepositoryImpl } from "../ticket/ticket-settings.repository.impl";
import { ThreatRepositoryImpl } from "../threat/threat.repository.impl";
import { TicketTargetRepositoryImpl } from "../ticket/ticket-target.repository.impl";
import { GameStateRepositoryImpl } from "../metrics/game-state.repository.impl";

/** Les repositories et adaptateurs : seuls à toucher `Game` et `Memory`. */
export const createRepositories = () => {
  const roomRepository = new RoomRepositoryImpl();
  return {
    constructionSiteRepository: new ConstructionSiteRepositoryImpl(),
    controllerRepository: new ControllerRepositoryImpl(roomRepository),
    creepActionsAdapter: new CreepActionsAdapterImpl(),
    creepRepository: new CreepRepositoryImpl(),
    energyStructureRepository: new EnergyStructureRepositoryImpl(roomRepository),
    gameStateRepository: new GameStateRepositoryImpl(roomRepository),
    metricsSegmentRepository: new MetricsSegmentRepositoryImpl(MetricsConfig.segmentId),
    roomRepository,
    sourceRepository: new SourceRepositoryImpl(roomRepository),
    spawnActionsAdapter: new SpawnActionsAdapterImpl(),
    spawnRepository: new SpawnRepositoryImpl(),
    spawnSettingsRepository: new SpawnSettingsRepositoryImpl(),
    structureRepository: new StructureRepositoryImpl(),
    threatRepository: new ThreatRepositoryImpl(),
    ticketSettingsRepository: new TicketSettingsRepositoryImpl(),
    ticketTargetRepository: new TicketTargetRepositoryImpl(),
  };
};
export type Repositories = ReturnType<typeof createRepositories>;
