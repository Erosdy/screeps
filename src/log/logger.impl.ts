import type { LogEvent } from "./log-event";
import type { LogFields } from "./log-fields";
import { LogLevel } from "./log-level";
import type { LogWriter } from "./log-writer";
import type { Logger } from "./logger";

/** Logger qui ajoute son contexte lié à chaque événement avant de le confier au `LogWriter`. */
export class LoggerImpl implements Logger {
  private readonly logWriter: LogWriter;
  private readonly context: LogFields;

  constructor(logWriter: LogWriter, context: LogFields = {}) {
    this.logWriter = logWriter;
    this.context = context;
  }

  error(event: LogEvent, fields: LogFields = {}): void {
    this.logWriter.write(LogLevel.Error, event, { ...this.context, ...fields });
  }

  warn(event: LogEvent, fields: LogFields = {}): void {
    this.logWriter.write(LogLevel.Warn, event, { ...this.context, ...fields });
  }

  info(event: LogEvent, fields: LogFields = {}): void {
    this.logWriter.write(LogLevel.Info, event, { ...this.context, ...fields });
  }

  debug(event: LogEvent, fields: LogFields = {}): void {
    this.logWriter.write(LogLevel.Debug, event, { ...this.context, ...fields });
  }

  with(fields: LogFields): Logger {
    return new LoggerImpl(this.logWriter, { ...this.context, ...fields });
  }
}
