import type { BehaviourNode } from "../behaviour/behaviour-node";
import type { CreepRepository } from "../creep/creep.repository";
import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { TicketBoard } from "../ticket/ticket-board";
import type { SpawnAssignerService } from "./spawn-assigner.service";
import type { SpawnAssignment } from "./spawn-assignment";
import type { SpawnContext } from "./spawn-context";
import type { SpawnSettings } from "./spawn-settings";
import type { SpawnSettingsRepository } from "./spawn-settings.repository";

/**
 * Donne les tickets spawn aux spawns libres, puis évalue l'arbre de chacun. Tourne après
 * l'assignation des creeps et avant leur exécution.
 */
export class RunSpawnsPhase implements Phase {
  readonly name = ProfileSection.RunSpawns;

  private readonly ticketBoard: TicketBoard;
  private readonly spawnAssignerService: SpawnAssignerService;
  private readonly creepRepository: CreepRepository;
  private readonly spawnTree: BehaviourNode<SpawnContext>;
  private readonly spawnSettingsRepository: SpawnSettingsRepository;

  constructor(
    ticketBoard: TicketBoard,
    spawnAssignerService: SpawnAssignerService,
    creepRepository: CreepRepository,
    spawnTree: BehaviourNode<SpawnContext>,
    spawnSettingsRepository: SpawnSettingsRepository,
  ) {
    this.ticketBoard = ticketBoard;
    this.spawnAssignerService = spawnAssignerService;
    this.creepRepository = creepRepository;
    this.spawnTree = spawnTree;
    this.spawnSettingsRepository = spawnSettingsRepository;
  }

  run(): void {
    const assignments: SpawnAssignment[] = this.spawnAssignerService.assign(this.ticketBoard.spawnTickets());
    const creepsByRoom: Map<string, number> = this.creepRepository.countByRoom();
    const spawnSettings: SpawnSettings = this.spawnSettingsRepository.get();
    for (const { spawn, ticket } of assignments) {
      this.spawnTree.tick({
        spawn,
        ticket,
        roomCreepCount: creepsByRoom.get(spawn.roomName) ?? 0,
        spawnSettings,
      });
    }
  }
}
