import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { ThreatWatchService } from "./threat-watch.service";

/** Journalise les agressions du tick. Ne fait que regarder : la défense viendra plus tard (roadmap 5). */
export class WatchThreatsPhase implements Phase {
  readonly name = ProfileSection.WatchThreats;

  private readonly threatWatchService: ThreatWatchService;
  private readonly now: () => number;

  constructor(threatWatchService: ThreatWatchService, now: () => number) {
    this.threatWatchService = threatWatchService;
    this.now = now;
  }

  run(): void {
    this.threatWatchService.watch(this.now());
  }
}
