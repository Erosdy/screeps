/**
 * Priorité d'un ticket : plus elle est haute, plus le ticket est pris tôt (ADR 0006).
 * Build (2) viendra s'intercaler avec les tickets build.
 */
export const TicketPriority = { Upgrade: 1, Fill: 3 } as const;
export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority];
