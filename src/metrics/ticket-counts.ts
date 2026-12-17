/** Tickets d'un type dans une room : combien existent, combien un creep tient. */
export interface TicketCounts {
  readonly total: number;
  /** Toujours 0 pour les tickets spawn : un spawn exécute le sien dans le tick, sans le garder. */
  readonly assigned: number;
}
