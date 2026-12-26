import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { TicketType } from "../ticket/ticket-type";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Ticket fill : verse l'énergie dans le spawn ou l'extension. Échoue pour un autre ticket. */
export class TransferEnergyNode implements BehaviourNode<CreepContext> {
  private readonly creepActionsAdapter: CreepActionsAdapter;
  private readonly actionReporter: ActionReporter;

  constructor(creepActionsAdapter: CreepActionsAdapter, actionReporter: ActionReporter) {
    this.creepActionsAdapter = creepActionsAdapter;
    this.actionReporter = actionReporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { ticket } = context;
    if (ticket?.type !== TicketType.Fill) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode = this.creepActionsAdapter.transferEnergy(
      context.creep.creepName,
      ticket.targetId,
    );
    // ERR_FULL : un autre creep a rempli la cible juste avant ; le ticket disparaîtra au tick suivant.
    return this.actionReporter.status(code, CreepAction.TransferEnergy, context, [ERR_FULL]);
  }
}
