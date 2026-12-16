import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { Logger } from "../log/logger";
import { TicketType } from "../ticket/ticket-type";
import { actionStatus } from "./action-status";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Ticket upgrade : verse l'énergie dans le controller. Échoue pour un autre ticket. */
export class UpgradeControllerNode implements BehaviourNode<CreepContext> {
  private readonly actions: CreepActionsAdapter;
  private readonly log: Logger;

  constructor(actions: CreepActionsAdapter, log: Logger) {
    this.actions = actions;
    this.log = log;
  }

  tick(context: CreepContext): NodeStatus {
    const { ticket } = context;
    if (ticket?.type !== TicketType.Upgrade) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode | ERR_ACCESS_DENIED = this.actions.upgradeController(
      context.creep.creepName,
      ticket.targetId,
    );
    return actionStatus(code, CreepAction.UpgradeController, context, this.log);
  }
}
