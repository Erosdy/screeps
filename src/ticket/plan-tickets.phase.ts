import type { CreepRepository } from "../creep/creep.repository";
import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { Need } from "../need/need";
import type { NeedSource } from "../need/need-source";
import type { TicketBoard } from "./ticket-board";
import type { TicketPlanner } from "./ticket-planner.service";

/** Recalcule les needs puis les tickets du tick, et les range dans le `TicketBoard`. */
export class PlanTicketsPhase implements Phase {
  readonly name = ProfileSection.PlanTickets;

  private readonly sources: readonly NeedSource[];
  private readonly planner: TicketPlanner;
  private readonly creeps: CreepRepository;
  private readonly board: TicketBoard;

  constructor(
    sources: readonly NeedSource[],
    planner: TicketPlanner,
    creeps: CreepRepository,
    board: TicketBoard,
  ) {
    this.sources = sources;
    this.planner = planner;
    this.creeps = creeps;
    this.board = board;
  }

  run(): void {
    const needs: Need[] = [];
    for (const source of this.sources) {
      needs.push(...source.collect());
    }
    const context = { creepCount: this.creeps.count() };
    this.board.replace(this.planner.plan(needs, context));
  }
}
