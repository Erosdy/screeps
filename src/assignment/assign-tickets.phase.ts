import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { TicketBoard } from "../ticket/ticket-board";
import type { AssignerService } from "./assigner.service";

/** Répartit entre les creeps les tickets calculés ce tick par `PlanTicketsPhase`. */
export class AssignTicketsPhase implements Phase {
  readonly name = ProfileSection.AssignTickets;

  private readonly board: TicketBoard;
  private readonly assigner: AssignerService;

  constructor(board: TicketBoard, assigner: AssignerService) {
    this.board = board;
    this.assigner = assigner;
  }

  run(): void {
    this.assigner.assign(this.board.creepTickets());
  }
}
