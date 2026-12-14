import type { Position } from "./position";

/** Un creep prêt à travailler, avec le ticket qu'il tient éventuellement. */
export interface CreepAssignment {
  readonly creepName: string;
  readonly ticketId: string | undefined;
  readonly pos: Position;
}
