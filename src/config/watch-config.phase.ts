import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { ConfigWatchService } from "./config-watch.service";

/** Journalise les réglages changés depuis la console, avant que les phases suivantes les utilisent. */
export class WatchConfigPhase implements Phase {
  readonly name = ProfileSection.WatchConfig;

  private readonly configWatchService: ConfigWatchService;

  constructor(configWatchService: ConfigWatchService) {
    this.configWatchService = configWatchService;
  }

  run(): void {
    this.configWatchService.watch();
  }
}
