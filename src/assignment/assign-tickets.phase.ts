import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { TicketBoard } from "../ticket/ticket-board";
import type { AssignerService } from "./assigner.service";

/** Répartit entre les creeps les tickets calculés ce tick par `PlanTicketsPhase`. */
export class AssignTicketsPhase implements Phase {
  readonly name = ProfileSection.AssignTickets;

  private readonly ticketBoard: TicketBoard;
  private readonly assignerService: AssignerService;

  constructor(ticketBoard: TicketBoard, assignerService: AssignerService) {
    this.ticketBoard = ticketBoard;
    this.assignerService = assignerService;
  }

  run(): void {
    this.assignerService.assign(this.ticketBoard.creepTickets());
  }
}
