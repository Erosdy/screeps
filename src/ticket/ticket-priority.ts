/**
 * Priorité d'un ticket : plus elle est haute, plus le ticket est pris tôt (ADR 0006).
 * Build (2) viendra s'intercaler avec les tickets build. Les tickets spawn ne sont jamais en
 * concurrence avec ceux des creeps : leur priorité ne sert qu'entre eux.
 */
export const TicketPriority = { Upgrade: 1, Fill: 3, Spawn: 4 } as const;
export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority];
