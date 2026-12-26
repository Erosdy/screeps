import type { BuildNeed, FillNeed, Need, SpawnNeed, UpgradeNeed } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";
import type { TicketSplitter } from "./ticket-splitter";
import { TicketType } from "./ticket-type";

/**
 * Transforme les needs en tickets en confiant chaque need au splitter de son type (ADR 0006).
 */
export class TicketPlanner {
  private readonly fillTicketSplitter: TicketSplitter<FillNeed>;
  private readonly buildTicketSplitter: TicketSplitter<BuildNeed>;
  private readonly upgradeTicketSplitter: TicketSplitter<UpgradeNeed>;
  private readonly spawnTicketSplitter: TicketSplitter<SpawnNeed>;

  constructor(
    fillTicketSplitter: TicketSplitter<FillNeed>,
    buildTicketSplitter: TicketSplitter<BuildNeed>,
    upgradeTicketSplitter: TicketSplitter<UpgradeNeed>,
    spawnTicketSplitter: TicketSplitter<SpawnNeed>,
  ) {
    this.fillTicketSplitter = fillTicketSplitter;
    this.buildTicketSplitter = buildTicketSplitter;
    this.upgradeTicketSplitter = upgradeTicketSplitter;
    this.spawnTicketSplitter = spawnTicketSplitter;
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
        return this.fillTicketSplitter.split(need, context);
      case TicketType.Build:
        return this.buildTicketSplitter.split(need, context);
      case TicketType.Upgrade:
        return this.upgradeTicketSplitter.split(need, context);
      case TicketType.Spawn:
        return this.spawnTicketSplitter.split(need, context);
    }
  }
}
