import type { SpawnTicket } from "../ticket/ticket";
import type { SpawnState } from "./spawn-state";

/** Un spawn libre et le ticket qu'il exécute ce tick, s'il y en a un. */
export interface SpawnAssignment {
  readonly spawn: SpawnState;
  readonly ticket: SpawnTicket | undefined;
}
