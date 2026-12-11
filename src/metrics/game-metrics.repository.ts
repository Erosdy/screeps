import type { GameMetrics } from "./game-metrics";

/** Lit dans `Game` les valeurs suivies par les métriques. */
export interface GameMetricsRepository {
  read(): GameMetrics;
}
