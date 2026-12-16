import type { BehaviourNode } from "../behaviour/behaviour-node";
import { SelectorNode } from "../behaviour/selector.node";
import { SequenceNode } from "../behaviour/sequence.node";
import type { Logger } from "../log/logger";
import type { SourceService } from "../room/source.service";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";
import { HarvestNode } from "./harvest.node";
import { IsDeliveringNode } from "./is-delivering.node";
import { IsHarvestingNode } from "./is-harvesting.node";
import { MoveToSourceNode } from "./move-to-source.node";
import { MoveToTargetNode } from "./move-to-target.node";
import { TransferEnergyNode } from "./transfer-energy.node";
import type { TripService } from "./trip.service";
import { UpdateTripNode } from "./update-trip.node";
import { UpgradeControllerNode } from "./upgrade-controller.node";

/**
 * L'arbre commun à tous les creeps polyvalents (ADR 0006) :
 * ```
 * Sequence
 * ├─ UpdateTrip                       plein → livrer ; vide → trajet terminé
 * └─ Selector
 *    ├─ Sequence « livrer »   [IsDelivering, MoveToTarget, Selector[TransferEnergy, UpgradeController]]
 *    └─ Sequence « récolter » [IsHarvesting, MoveToSource, Harvest]
 * ```
 * Un creep qui livre sans ticket ne tombe pas dans « récolter » (`IsHarvesting`) : il est plein,
 * il attend que l'assignateur lui en donne un.
 */
export const buildCreepTree = (
  trip: TripService,
  sources: SourceService,
  actions: CreepActionsAdapter,
  log: Logger,
): BehaviourNode<CreepContext> => {
  const deliver = new SequenceNode<CreepContext>([
    new IsDeliveringNode(),
    new MoveToTargetNode(actions, log),
    new SelectorNode<CreepContext>([
      new TransferEnergyNode(actions, log),
      new UpgradeControllerNode(actions, log),
    ]),
  ]);
  const harvest = new SequenceNode<CreepContext>([
    new IsHarvestingNode(),
    new MoveToSourceNode(sources, actions, log),
    new HarvestNode(actions, log),
  ]);
  return new SequenceNode<CreepContext>([
    new UpdateTripNode(trip),
    new SelectorNode<CreepContext>([deliver, harvest]),
  ]);
};
