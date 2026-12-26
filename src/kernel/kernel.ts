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
  private readonly tickProfiler: TickProfiler;
  private readonly logger: Logger;

  constructor(phases: readonly Phase[], tickProfiler: TickProfiler, logger: Logger) {
    this.phases = phases;
    this.tickProfiler = tickProfiler;
    this.logger = logger;
  }

  tick(): void {
    for (const phase of this.phases) {
      this.tickProfiler.measure(phase.name, () => {
        this.runSafely(phase);
      });
    }
  }

  private runSafely(phase: Phase): void {
    try {
      phase.run();
    } catch (error: unknown) {
      this.logger.error(LogEvent.PhaseFailed, {
        phase: phase.name,
        err: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
    }
  }
}
