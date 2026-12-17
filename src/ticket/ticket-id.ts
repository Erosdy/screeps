import type { TicketType } from "./ticket-type";

/**
 * Id déterministe d'un ticket : `<type>:<cibleId>:<index>` (le nom de la room pour un ticket
 * sans cible, comme spawn). Les tickets sont recalculés à chaque
 * tick ; c'est leur id qui permet à un creep de retrouver le sien d'un tick à l'autre.
 */
export type TicketId = `${TicketType}:${string}:${string}`;

export const ticketId = (type: TicketType, key: string, index: number): TicketId =>
  `${type}:${key}:${String(index)}`;
