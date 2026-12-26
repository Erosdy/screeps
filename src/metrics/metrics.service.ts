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
  private readonly gameMetricsRepository: GameMetricsRepository;
  private readonly metricsSegmentRepository: MetricsSegmentRepository;
  private readonly actionCounter: ActionCounter;
  private readonly ticketStatsService: TicketStatsService;
  private readonly historySize: number;
  private readonly history: TickMetrics[] = [];

  constructor(
    gameMetricsRepository: GameMetricsRepository,
    metricsSegmentRepository: MetricsSegmentRepository,
    actionCounter: ActionCounter,
    ticketStatsService: TicketStatsService,
    historySize: number,
  ) {
    this.gameMetricsRepository = gameMetricsRepository;
    this.metricsSegmentRepository = metricsSegmentRepository;
    this.actionCounter = actionCounter;
    this.ticketStatsService = ticketStatsService;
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
      actions: this.actionCounter.drain(),
      tickets: this.ticketStatsService.countByRoom(),
      ...this.gameMetricsRepository.read(),
    });
    if (this.history.length > this.historySize) {
      this.history.splice(0, this.history.length - this.historySize);
    }
    this.metricsSegmentRepository.write(JSON.stringify({ v: FORMAT_VERSION, ticks: this.history }));
  }
}
