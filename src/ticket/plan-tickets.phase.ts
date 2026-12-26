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

  private readonly needSources: readonly NeedSource[];
  private readonly ticketPlanner: TicketPlanner;
  private readonly creepRepository: CreepRepository;
  private readonly ticketBoard: TicketBoard;

  constructor(
    needSources: readonly NeedSource[],
    ticketPlanner: TicketPlanner,
    creepRepository: CreepRepository,
    ticketBoard: TicketBoard,
  ) {
    this.needSources = needSources;
    this.ticketPlanner = ticketPlanner;
    this.creepRepository = creepRepository;
    this.ticketBoard = ticketBoard;
  }

  run(): void {
    const needs: Need[] = [];
    for (const source of this.needSources) {
      needs.push(...source.collect());
    }
    const context = { creepCount: this.creepRepository.count() };
    this.ticketBoard.replace(this.ticketPlanner.plan(needs, context));
  }
}
