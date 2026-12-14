// Champs ajoutés à `Memory` par le bot.
interface Memory {
  /** Surcharge à chaud de la config du logger, saisie à la main : validée à la lecture. */
  log?: unknown;
}

// Champs ajoutés à la mémoire de chaque creep.
interface CreepMemory {
  /** Ticket tenu par le creep : la seule décision persistée de l'assignation (ADR 0006). */
  ticketId?: string;
}
