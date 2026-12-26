// Champs ajoutés à `Memory` par le bot.
interface Memory {
  /** Surcharge à chaud de la config du logger, saisie à la main : validée à la lecture. */
  log?: unknown;
  /** Surcharge à chaud des réglages de la colonie (`spawn`, `ticket`), saisie à la main : validée à la lecture. */
  config?: unknown;
}

// Champs ajoutés à la mémoire de chaque creep.
interface CreepMemory {
  /** Ticket tenu par le creep : la seule décision persistée de l'assignation (ADR 0006). */
  ticketId?: string;
  /**
   * Moitié du cycle où se trouve le creep : `true` de plein à vide (il consomme), `false` de vide
   * à plein (il récolte). L'énergie seule ne suffit pas à le savoir à mi-chemin (ADR 0006).
   */
  working?: boolean;
  /** Source réservée pour récolter, tant que le creep n'est pas `working` (une place par creep). */
  sourceId?: string;
}
