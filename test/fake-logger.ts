import type { LogFields } from "../src/log/log-fields";
import type { LogLevel } from "../src/log/log-level";
import type { Logger } from "../src/log/logger";

export interface LoggedEvent {
  readonly level: LogLevel;
  readonly event: string;
  readonly fields: LogFields;
}

/** Enregistre les événements au lieu de les écrire, contexte lié compris. */
export class FakeLogger implements Logger {
  readonly events: LoggedEvent[];
  private readonly context: LogFields;

  constructor(events: LoggedEvent[] = [], context: LogFields = {}) {
    this.events = events;
    this.context = context;
  }

  error(event: string, fields: LogFields = {}): void {
    this.events.push({ level: "error", event, fields: { ...this.context, ...fields } });
  }

  warn(event: string, fields: LogFields = {}): void {
    this.events.push({ level: "warn", event, fields: { ...this.context, ...fields } });
  }

  info(event: string, fields: LogFields = {}): void {
    this.events.push({ level: "info", event, fields: { ...this.context, ...fields } });
  }

  debug(event: string, fields: LogFields = {}): void {
    this.events.push({ level: "debug", event, fields: { ...this.context, ...fields } });
  }

  with(fields: LogFields): Logger {
    return new FakeLogger(this.events, { ...this.context, ...fields });
  }
}
