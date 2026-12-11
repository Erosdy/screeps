import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { Phase } from "./phase";
import type { TickProfiler } from "./tick-profiler";

/**
 * Exécute les phases dans l'ordre et mesure le CPU de chacune. Une phase qui plante est
 * journalisée sans empêcher les suivantes de tourner : un bug dans une phase ne doit pas
 * figer toute la colonie.
 */
export class Kernel {
  private readonly phases: readonly Phase[];
  private readonly profiler: TickProfiler;
  private readonly log: Logger;

  constructor(phases: readonly Phase[], profiler: TickProfiler, log: Logger) {
    this.phases = phases;
    this.profiler = profiler;
    this.log = log;
  }

  tick(): void {
    for (const phase of this.phases) {
      this.profiler.measure(phase.name, () => {
        this.runSafely(phase);
      });
    }
  }

  private runSafely(phase: Phase): void {
    try {
      phase.run();
    } catch (error: unknown) {
      this.log.error(LogEvent.PhaseFailed, {
        phase: phase.name,
        err: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
    }
  }
}
