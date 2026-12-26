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

  private readonly ticketBoard: TicketBoard;
  private readonly creepRepository: CreepRepository;
  private readonly ticketTargetRepository: TicketTargetRepository;
  private readonly creepTree: BehaviourNode<CreepContext>;

  constructor(
    ticketBoard: TicketBoard,
    creepRepository: CreepRepository,
    ticketTargetRepository: TicketTargetRepository,
    creepTree: BehaviourNode<CreepContext>,
  ) {
    this.ticketBoard = ticketBoard;
    this.creepRepository = creepRepository;
    this.ticketTargetRepository = ticketTargetRepository;
    this.creepTree = creepTree;
  }

  run(): void {
    const ticketsById = new Map<string, CreepTicket>(
      this.ticketBoard.creepTickets().map((ticket) => [ticket.id, ticket]),
    );
    const creeps: CreepState[] = this.creepRepository.findReady();
    for (const creep of creeps) {
      const ticket: CreepTicket | undefined =
        creep.ticketId === undefined ? undefined : ticketsById.get(creep.ticketId);
      const target: Position | undefined =
        ticket === undefined ? undefined : this.ticketTargetRepository.findPosition(ticket.targetId);
      this.creepTree.tick({ creep, working: creep.working, ticket, target, source: undefined });
    }
  }
}
