import type { LogLevel } from "./log-level";
import type { LogSinkName } from "./log-sink-name";

/** Configuration du logger appliquée pendant un tick. */
export interface LogConfig {
  /** Seuil : les événements plus bavards que ce niveau sont ignorés. */
  readonly level: LogLevel;
  /** Au-delà, les lignes du tick sont comptées puis résumées par un `log.dropped`. */
  readonly maxLinesPerTick: number;
  readonly sinks: readonly LogSinkName[];
}
