import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { TicketType } from "../ticket/ticket-type";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Ticket upgrade : verse l'énergie dans le controller. Échoue pour un autre ticket. */
export class UpgradeControllerNode implements BehaviourNode<CreepContext> {
  private readonly creepActionsAdapter: CreepActionsAdapter;
  private readonly actionReporter: ActionReporter;

  constructor(creepActionsAdapter: CreepActionsAdapter, actionReporter: ActionReporter) {
    this.creepActionsAdapter = creepActionsAdapter;
    this.actionReporter = actionReporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { ticket } = context;
    if (ticket?.type !== TicketType.Upgrade) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode | ERR_ACCESS_DENIED = this.creepActionsAdapter.upgradeController(
      context.creep.creepName,
      ticket.targetId,
    );
    return this.actionReporter.status(code, CreepAction.UpgradeController, context);
  }
}
