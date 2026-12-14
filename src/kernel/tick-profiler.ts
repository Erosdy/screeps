import type { CpuClock } from "./cpu-clock";
import type { ProfileSection } from "./profile-section";
import type { TickProfile } from "./tick-profile";

/**
 * Mesure le CPU de chaque section du tick. Le profil vit dans le heap, écrasé à chaque tick :
 * c'est une métrique, pas un log. Les métriques (#6) le liront après `endTick`.
 */
export class TickProfiler {
  private readonly clock: CpuClock;
  private sections: Partial<Record<ProfileSection, number>> = {};
  private last: TickProfile | undefined;

  constructor(clock: CpuClock) {
    this.clock = clock;
  }

  beginTick(): void {
    this.sections = {};
  }

  /** Exécute `section` et additionne son CPU sous `name`, même si elle lève une exception. */
  measure(name: ProfileSection, section: () => void): void {
    const start: number = this.clock.used();
    try {
      section();
    } finally {
      this.sections[name] = (this.sections[name] ?? 0) + this.clock.used() - start;
    }
  }

  endTick(): void {
    this.last = { sections: this.sections, total: this.clock.used() };
  }

  /** Profil du dernier tick terminé, `undefined` avant la fin du premier tick après un reset. */
  lastTick(): TickProfile | undefined {
    return this.last;
  }
}
