import type { LogEvent } from "./log-event";
import type { LogFields } from "./log-fields";

/**
 * Journal d'événements. `event` vient du catalogue `LogEvent` : un identifiant stable
 * sur lequel on filtre, pas une phrase : le contexte va dans `fields`.
 */
export interface Logger {
  error(event: LogEvent, fields?: LogFields): void;
  warn(event: LogEvent, fields?: LogFields): void;
  info(event: LogEvent, fields?: LogFields): void;
  debug(event: LogEvent, fields?: LogFields): void;
  /** Renvoie un logger qui ajoute `fields` à chacun de ses événements. */
  with(fields: LogFields): Logger;
}
