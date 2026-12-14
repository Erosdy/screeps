import type { Position } from "./position";

/** Un creep sorti du spawn, avec son énergie et le ticket qu'il tient éventuellement. */
export interface CreepAssignment {
  readonly creepName: string;
  readonly ticketId: string | undefined;
  readonly pos: Position;
  readonly energy: number;
  readonly energyCapacity: number;
}
