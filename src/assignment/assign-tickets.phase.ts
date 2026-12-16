import type { CreepCycleService } from "../creep/creep-cycle.service";
import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { TicketBoard } from "../ticket/ticket-board";
import type { AssignerService } from "./assigner.service";

/**
 * Fait avancer le cycle des creeps (fin de trajet, source), puis leur répartit les tickets
 * calculés ce tick par `PlanTicketsPhase`. Dans cet ordre : un creep qui finit son trajet
 * reçoit un nouveau ticket dans le même tick.
 */
export class AssignTicketsPhase implements Phase {
  readonly name = ProfileSection.AssignTickets;

  private readonly board: TicketBoard;
  private readonly cycle: CreepCycleService;
  private readonly assigner: AssignerService;

  constructor(board: TicketBoard, cycle: CreepCycleService, assigner: AssignerService) {
    this.board = board;
    this.cycle = cycle;
    this.assigner = assigner;
  }

  run(): void {
    this.cycle.advance();
    this.assigner.assign(this.board.all());
  }
}
