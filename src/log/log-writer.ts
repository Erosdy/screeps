import type { LogConfig } from "./log-config";
import { LogEvent } from "./log-event";
import type { LogFields } from "./log-fields";
import { isLevelEnabled, LogLevel } from "./log-level";
import type { LogSink } from "./log-sink";
import type { LogSinkName } from "./log-sink-name";
import { formatLogfmt } from "./logfmt";

/**
 * Cœur du logger, partagé par tous les `Logger` : applique la config du tick (niveau,
 * plafond de lignes) et envoie les lignes logfmt aux sorties actives.
 * `beginTick` et `endTick` encadrent chaque tick.
 */
export class LogWriter {
  private readonly sinks: Readonly<Record<LogSinkName, LogSink>>;
  private config: LogConfig;
  private time = 0;
  private written = 0;
  private dropped = 0;

  constructor(sinks: Readonly<Record<LogSinkName, LogSink>>, initialConfig: LogConfig) {
    this.sinks = sinks;
    this.config = initialConfig;
  }

  beginTick(time: number, config: LogConfig): void {
    const previousLevel: LogLevel = this.config.level;
    this.time = time;
    this.config = config;
    this.written = 0;
    this.dropped = 0;
    if (config.level !== previousLevel) {
      // Écrit quel que soit le seuil : c'est ce qui explique pourquoi des logs apparaissent ou disparaissent.
      this.emit(LogLevel.Info, LogEvent.LogLevelChanged, { from: previousLevel, to: config.level });
    }
  }

  endTick(): void {
    if (this.dropped > 0) {
      this.send(
        this.format(LogLevel.Warn, LogEvent.LogDropped, {
          n: this.dropped,
          max: this.config.maxLinesPerTick,
        }),
      );
    }
  }

  write(level: LogLevel, event: LogEvent, fields: LogFields): void {
    if (isLevelEnabled(level, this.config.level)) {
      this.emit(level, event, fields);
    }
  }

  private emit(level: LogLevel, event: LogEvent, fields: LogFields): void {
    if (this.written >= this.config.maxLinesPerTick) {
      this.dropped++;
      return;
    }
    this.written++;
    this.send(this.format(level, event, fields));
  }

  private format(level: LogLevel, event: LogEvent, fields: LogFields): string {
    return formatLogfmt({ t: this.time, lvl: level, evt: event, ...fields });
  }

  private send(line: string): void {
    for (const name of this.config.sinks) {
      this.sinks[name].write(line);
    }
  }
}
