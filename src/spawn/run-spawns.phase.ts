import type { BehaviourNode } from "../behaviour/behaviour-node";
import type { CreepRepository } from "../creep/creep.repository";
import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { TicketBoard } from "../ticket/ticket-board";
import type { SpawnAssignerService } from "./spawn-assigner.service";
import type { SpawnAssignment } from "./spawn-assignment";
import type { SpawnContext } from "./spawn-context";

/**
 * Donne les tickets spawn aux spawns libres, puis évalue l'arbre de chacun. Tourne après
 * l'assignation des creeps et avant leur exécution.
 */
export class RunSpawnsPhase implements Phase {
  readonly name = ProfileSection.RunSpawns;

  private readonly board: TicketBoard;
  private readonly assigner: SpawnAssignerService;
  private readonly creeps: CreepRepository;
  private readonly tree: BehaviourNode<SpawnContext>;

  constructor(
    board: TicketBoard,
    assigner: SpawnAssignerService,
    creeps: CreepRepository,
    tree: BehaviourNode<SpawnContext>,
  ) {
    this.board = board;
    this.assigner = assigner;
    this.creeps = creeps;
    this.tree = tree;
  }

  run(): void {
    const assignments: SpawnAssignment[] = this.assigner.assign(this.board.spawnTickets());
    const creepsByRoom: Map<string, number> = this.creeps.countByRoom();
    for (const { spawn, ticket } of assignments) {
      this.tree.tick({ spawn, ticket, roomCreepCount: creepsByRoom.get(spawn.roomName) ?? 0 });
    }
  }
}
