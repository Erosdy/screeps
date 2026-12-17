import type { Position } from "../map/position";
import type { HarvestSource } from "../room/harvest-source";
import type { CreepTicket } from "../ticket/ticket";
import type { CreepState } from "./creep-state";

/**
 * Ce que le behaviour tree d'un creep voit pendant un tick. Construit par `RunCreepsPhase` à
 * chaque tick et jeté ensuite : ce n'est pas un état du tree.
 * Les champs modifiables sont remplis par les nœuds au fil du tick, pour que la suite du tree voie
 * les décisions prises : `working` et `ticket` par `UpdateWorkCycleNode`, `source` par `MoveToSourceNode`.
 */
export interface CreepContext {
  readonly creep: CreepState;
  working: boolean;
  ticket: CreepTicket | undefined;
  /** Position de la cible du ticket, `undefined` sans ticket ou si elle n'est plus visible. */
  readonly target: Position | undefined;
  /** Source où récolter ce tick, `undefined` tant que `MoveToSourceNode` n'est pas passé. */
  source: HarvestSource | undefined;
}
