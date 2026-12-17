/**
 * Types de travail. Partagés par les needs et les tickets : un need de type `fill` donne des
 * tickets de type `fill` (ADR 0006).
 */
export const TicketType = { Fill: "fill", Build: "build", Upgrade: "upgrade", Spawn: "spawn" } as const;
export type TicketType = (typeof TicketType)[keyof typeof TicketType];
