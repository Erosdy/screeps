import type { CreepState } from "../src/creep/creep-state";
import type { Position } from "../src/map/position";

export const at = (x: number, y: number, roomName = "W1N1"): Position => ({ x, y, roomName });

interface CreepOptions {
  readonly ticketId?: string;
  readonly energy?: number;
  readonly working?: boolean;
  readonly sourceId?: string;
}

/** Par défaut : un creep vide, sans ticket ni source, qui récolte. */
export const creepState = (creepName: string, pos: Position, options: CreepOptions = {}): CreepState => ({
  creepName,
  ticketId: options.ticketId,
  pos,
  energy: options.energy ?? 0,
  energyCapacity: 50,
  working: options.working ?? false,
  sourceId: options.sourceId,
});
