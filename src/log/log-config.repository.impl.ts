import type { LogConfig } from "./log-config";
import type { LogConfigRepository } from "./log-config.repository";
import { isLogLevel } from "./log-level";
import { isLogSinkName } from "./log-sink-name";

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * `Memory.log` est saisi à la main dans la console : chaque champ invalide ou absent
 * retombe sur sa valeur par défaut au lieu de casser le logger.
 */
export class LogConfigRepositoryImpl implements LogConfigRepository {
  private readonly defaults: LogConfig;

  constructor(defaults: LogConfig) {
    this.defaults = defaults;
  }

  get(): LogConfig {
    const override: unknown = Memory.log;
    if (!isRecord(override)) {
      return this.defaults;
    }
    const level: unknown = override["level"];
    const maxLinesPerTick: unknown = override["maxLinesPerTick"];
    const sinks: unknown = override["sinks"];
    return {
      level: isLogLevel(level) ? level : this.defaults.level,
      maxLinesPerTick:
        typeof maxLinesPerTick === "number" && Number.isInteger(maxLinesPerTick) && maxLinesPerTick >= 0
          ? maxLinesPerTick
          : this.defaults.maxLinesPerTick,
      sinks: Array.isArray(sinks) ? sinks.filter(isLogSinkName) : this.defaults.sinks,
    };
  }
}
