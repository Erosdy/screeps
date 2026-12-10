import type { LogFields } from "./log-fields";

/**
 * Journal d'événements. `event` est un identifiant stable (`phase.failed`, `creep.purged`)
 * sur lequel on filtre, pas une phrase : le contexte va dans `fields`.
 */
export interface Logger {
  error(event: string, fields?: LogFields): void;
  warn(event: string, fields?: LogFields): void;
  info(event: string, fields?: LogFields): void;
  debug(event: string, fields?: LogFields): void;
  /** Renvoie un logger qui ajoute `fields` à chacun de ses événements. */
  with(fields: LogFields): Logger;
}
