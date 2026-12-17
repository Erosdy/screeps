import { ProfileSection } from "../kernel/profile-section";
import type { TickProfile } from "../kernel/tick-profile";
import type { ActionCounter } from "./action-counter";
import type { GameMetricsRepository } from "./game-metrics.repository";
import type { MetricsSegmentRepository } from "./metrics-segment.repository";
import type { TicketStatsService } from "./ticket-stats.service";
import type { TickMetrics } from "./tick-metrics";

/** Version du format du segment, à incrémenter si sa structure change. */
const FORMAT_VERSION = 1;

const round = (cpu: number): number => Math.round(cpu * 100) / 100;

/**
 * Collecte les métriques de chaque tick et publie les `historySize` derniers ticks dans le segment.
 * L'historique vit dans le heap : l'outil externe peut lire rarement sans perdre de tick,
 * et un global reset ne fait perdre que les ticks pas encore lus.
 */
export class MetricsService {
  private readonly game: GameMetricsRepository;
  private readonly segment: MetricsSegmentRepository;
  private readonly actions: ActionCounter;
  private readonly tickets: TicketStatsService;
  private readonly historySize: number;
  private readonly history: TickMetrics[] = [];

  constructor(
    game: GameMetricsRepository,
    segment: MetricsSegmentRepository,
    actions: ActionCounter,
    tickets: TicketStatsService,
    historySize: number,
  ) {
    this.game = game;
    this.segment = segment;
    this.actions = actions;
    this.tickets = tickets;
    this.historySize = historySize;
  }

  record(time: number, profile: TickProfile): void {
    const sections: Partial<Record<ProfileSection, number>> = {};
    const names: ProfileSection[] = Object.values(ProfileSection);
    for (const name of names) {
      const cpu: number | undefined = profile.sections[name];
      if (cpu !== undefined) {
        sections[name] = round(cpu);
      }
    }
    this.history.push({
      t: time,
      cpu: { total: round(profile.total), sections },
      actions: this.actions.drain(),
      tickets: this.tickets.countByRoom(),
      ...this.game.read(),
    });
    if (this.history.length > this.historySize) {
      this.history.splice(0, this.history.length - this.historySize);
    }
    this.segment.write(JSON.stringify({ v: FORMAT_VERSION, ticks: this.history }));
  }
}
