import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { Logger } from "../log/logger";
import { actionStatus } from "./action-status";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Récolte la source choisie par `MoveToSourceNode`, qui passe avant et amène le creep au contact. */
export class HarvestNode implements BehaviourNode<CreepContext> {
  private readonly actions: CreepActionsAdapter;
  private readonly log: Logger;

  constructor(actions: CreepActionsAdapter, log: Logger) {
    this.actions = actions;
    this.log = log;
  }

  tick(context: CreepContext): NodeStatus {
    const { source } = context;
    if (source === undefined) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode = this.actions.harvest(context.creep.creepName, source.id);
    // ERR_NOT_ENOUGH_RESOURCES : source épuisée, elle se recharge ; le creep attend sur place.
    return actionStatus(code, CreepAction.Harvest, context, this.log, [ERR_NOT_ENOUGH_RESOURCES]);
  }
}
