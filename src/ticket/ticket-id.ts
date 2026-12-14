import type { TicketType } from "./ticket-type";

/**
 * Id déterministe d'un ticket : `<type>:<cibleId>:<index>`. Les tickets sont recalculés à chaque
 * tick ; c'est leur id qui permet à un creep de retrouver le sien d'un tick à l'autre.
 */
export type TicketId = `${TicketType}:${string}:${string}`;

export const ticketId = (type: TicketType, targetId: string, index: number): TicketId =>
  `${type}:${targetId}:${String(index)}`;
