import type { BuildNeed, FillNeed, Need, SpawnNeed, UpgradeNeed } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";
import type { TicketSplitter } from "./ticket-splitter";
import { TicketType } from "./ticket-type";

/**
 * Transforme les needs en tickets en confiant chaque need au splitter de son type (ADR 0006).
 */
export class TicketPlanner {
  private readonly fill: TicketSplitter<FillNeed>;
  private readonly build: TicketSplitter<BuildNeed>;
  private readonly upgrade: TicketSplitter<UpgradeNeed>;
  private readonly spawn: TicketSplitter<SpawnNeed>;

  constructor(
    fill: TicketSplitter<FillNeed>,
    build: TicketSplitter<BuildNeed>,
    upgrade: TicketSplitter<UpgradeNeed>,
    spawn: TicketSplitter<SpawnNeed>,
  ) {
    this.fill = fill;
    this.build = build;
    this.upgrade = upgrade;
    this.spawn = spawn;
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
      case TicketType.Build:
        return this.build.split(need, context);
      case TicketType.Upgrade:
        return this.upgrade.split(need, context);
      case TicketType.Spawn:
        return this.spawn.split(need, context);
    }
  }
}
