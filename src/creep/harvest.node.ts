import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Récolte la source choisie par `MoveToSourceNode`, qui passe avant et amène le creep au contact. */
export class HarvestNode implements BehaviourNode<CreepContext> {
  private readonly creepActionsAdapter: CreepActionsAdapter;
  private readonly actionReporter: ActionReporter;

  constructor(creepActionsAdapter: CreepActionsAdapter, actionReporter: ActionReporter) {
    this.creepActionsAdapter = creepActionsAdapter;
    this.actionReporter = actionReporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { source } = context;
    if (source === undefined) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode = this.creepActionsAdapter.harvest(context.creep.creepName, source.id);
    // ERR_NOT_ENOUGH_RESOURCES : source épuisée, elle se recharge ; le creep attend sur place.
    return this.actionReporter.status(code, CreepAction.Harvest, context, [ERR_NOT_ENOUGH_RESOURCES]);
  }
}
