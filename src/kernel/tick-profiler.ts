import type { CpuClock } from "./cpu-clock";
import type { ProfileSection } from "./profile-section";
import type { TickProfile } from "./tick-profile";

/**
 * Mesure le CPU de chaque section du tick. Le profil vit dans le heap, écrasé à chaque tick :
 * c'est une métrique, pas un log. Les métriques (#6) le liront après `endTick`.
 */
export class TickProfiler {
  private readonly cpuClock: CpuClock;
  private sections: Partial<Record<ProfileSection, number>> = {};
  private last: TickProfile | undefined;

  constructor(cpuClock: CpuClock) {
    this.cpuClock = cpuClock;
  }

  beginTick(): void {
    this.sections = {};
  }

  /** Exécute `section` et additionne son CPU sous `name`, même si elle lève une exception. */
  measure(name: ProfileSection, section: () => void): void {
    const start: number = this.cpuClock.used();
    try {
      section();
    } finally {
      this.sections[name] = (this.sections[name] ?? 0) + this.cpuClock.used() - start;
    }
  }

  endTick(): void {
    this.last = { sections: this.sections, total: this.cpuClock.used() };
  }

  /** Profil du dernier tick terminé, `undefined` avant la fin du premier tick après un reset. */
  lastTick(): TickProfile | undefined {
    return this.last;
  }
}
