import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { ThreatWatchService } from "./threat-watch.service";

/** Journalise les agressions du tick. Ne fait que regarder : la défense viendra plus tard (roadmap 5). */
export class WatchThreatsPhase implements Phase {
  readonly name = ProfileSection.WatchThreats;

  private readonly watcher: ThreatWatchService;
  private readonly now: () => number;

  constructor(watcher: ThreatWatchService, now: () => number) {
    this.watcher = watcher;
    this.now = now;
  }

  run(): void {
    this.watcher.watch(this.now());
  }
}
