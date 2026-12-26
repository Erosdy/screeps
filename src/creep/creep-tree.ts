import type { BehaviourNode } from "../behaviour/behaviour-node";
import { SelectorNode } from "../behaviour/selector.node";
import { SequenceNode } from "../behaviour/sequence.node";
import type { SourceService } from "../room/source.service";
import type { ActionReporter } from "./action-reporter";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";
import { BuildNode } from "./build.node";
import { HarvestNode } from "./harvest.node";
import { IsDeliveringNode } from "./is-delivering.node";
import { IsHarvestingNode } from "./is-harvesting.node";
import { MoveToSourceNode } from "./move-to-source.node";
import { MoveToTargetNode } from "./move-to-target.node";
import { TransferEnergyNode } from "./transfer-energy.node";
import type { WorkCycleService } from "./work-cycle.service";
import { UpdateWorkCycleNode } from "./update-work-cycle.node";
import { UpgradeControllerNode } from "./upgrade-controller.node";

/**
 * L'arbre commun à tous les creeps polyvalents (ADR 0006) :
 * ```
 * Sequence
 * ├─ UpdateWorkCycle                       plein → livrer ; vide → trajet terminé
 * └─ Selector
 *    ├─ Sequence « livrer »   [IsDelivering, MoveToTarget, Selector[TransferEnergy, Build, UpgradeController]]
 *    └─ Sequence « récolter » [IsHarvesting, MoveToSource, Harvest]
 * ```
 * Un creep qui livre sans ticket ne tombe pas dans « récolter » (`IsHarvesting`) : il est plein,
 * il attend que l'assignateur lui en donne un.
 */
export const buildCreepTree = (
  workCycleService: WorkCycleService,
  sourceService: SourceService,
  creepActionsAdapter: CreepActionsAdapter,
  actionReporter: ActionReporter,
): BehaviourNode<CreepContext> => {
  const deliver = new SequenceNode<CreepContext>([
    new IsDeliveringNode(),
    new MoveToTargetNode(creepActionsAdapter, actionReporter),
    new SelectorNode<CreepContext>([
      new TransferEnergyNode(creepActionsAdapter, actionReporter),
      new BuildNode(creepActionsAdapter, actionReporter),
      new UpgradeControllerNode(creepActionsAdapter, actionReporter),
    ]),
  ]);
  const harvest = new SequenceNode<CreepContext>([
    new IsHarvestingNode(),
    new MoveToSourceNode(sourceService, creepActionsAdapter, actionReporter),
    new HarvestNode(creepActionsAdapter, actionReporter),
  ]);
  return new SequenceNode<CreepContext>([
    new UpdateWorkCycleNode(workCycleService),
    new SelectorNode<CreepContext>([deliver, harvest]),
  ]);
};
