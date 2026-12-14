import type { FillNeed, Need, UpgradeNeed } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";
import type { TicketSplitter } from "./ticket-splitter";
import { TicketType } from "./ticket-type";

/**
 * Transforme les needs en tickets en confiant chaque need au splitter de son type (ADR 0006).
 */
export class TicketPlanner {
  private readonly fill: TicketSplitter<FillNeed>;
  private readonly upgrade: TicketSplitter<UpgradeNeed>;

  constructor(fill: TicketSplitter<FillNeed>, upgrade: TicketSplitter<UpgradeNeed>) {
    this.fill = fill;
    this.upgrade = upgrade;
  }

  plan(needs: readonly Need[], context: PlanningContext): Ticket[] {
    const tickets: Ticket[] = [];
    for (const need of needs) {
      tickets.push(...this.split(need, context));
    }
    return tickets;
  }

  private split(need: Need, context: PlanningContext): Ticket[] {
    switch (need.type) {
      case TicketType.Fill:
        return this.fill.split(need, context);
      case TicketType.Upgrade:
        return this.upgrade.split(need, context);
    }
  }
}
