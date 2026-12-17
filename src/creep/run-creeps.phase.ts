import type { BehaviourNode } from "../behaviour/behaviour-node";
import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { Position } from "../map/position";
import type { CreepTicket } from "../ticket/ticket";
import type { TicketBoard } from "../ticket/ticket-board";
import type { TicketTargetRepository } from "../ticket/ticket-target.repository";
import type { CreepContext } from "./creep-context";
import type { CreepRepository } from "./creep.repository";
import type { CreepState } from "./creep-state";

/**
 * Fait agir chaque creep : construit son contexte du tick (son ticket et la position de sa cible),
 * puis évalue son behaviour tree depuis la racine. Tourne après l'assignation.
 */
export class RunCreepsPhase implements Phase {
  readonly name = ProfileSection.RunCreeps;

  private readonly board: TicketBoard;
  private readonly creeps: CreepRepository;
  private readonly targets: TicketTargetRepository;
  private readonly tree: BehaviourNode<CreepContext>;

  constructor(
    board: TicketBoard,
    creeps: CreepRepository,
    targets: TicketTargetRepository,
    tree: BehaviourNode<CreepContext>,
  ) {
    this.board = board;
    this.creeps = creeps;
    this.targets = targets;
    this.tree = tree;
  }

  run(): void {
    const ticketsById = new Map<string, CreepTicket>(
      this.board.creepTickets().map((ticket) => [ticket.id, ticket]),
    );
    const creeps: CreepState[] = this.creeps.findReady();
    for (const creep of creeps) {
      const ticket: CreepTicket | undefined =
        creep.ticketId === undefined ? undefined : ticketsById.get(creep.ticketId);
      const target: Position | undefined =
        ticket === undefined ? undefined : this.targets.findPosition(ticket.targetId);
      this.tree.tick({ creep, working: creep.working, ticket, target, source: undefined });
    }
  }
}
