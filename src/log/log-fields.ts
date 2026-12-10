/**
 * Contexte d'un événement de log : des paires clé/valeur à plat, pour rester filtrables
 * côté Loki (`creep=Bob`, `ticketId=build:abc`). Les valeurs `undefined` sont omises.
 */
export type LogFields = Readonly<Record<string, string | number | boolean | undefined>>;
