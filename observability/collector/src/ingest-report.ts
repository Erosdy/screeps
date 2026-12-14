import type { TickGap } from "./tick-gap.ts";

/** Résultat de la lecture d'un segment : ce qui était nouveau et ce qui manquait. */
export interface IngestReport {
  readonly freshTicks: number;
  readonly gaps: readonly TickGap[];
}
