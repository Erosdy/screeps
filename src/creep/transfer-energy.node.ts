import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { TicketType } from "../ticket/ticket-type";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Ticket fill : verse l'énergie dans le spawn ou l'extension. Échoue pour un autre ticket. */
export class TransferEnergyNode implements BehaviourNode<CreepContext> {
  private readonly actions: CreepActionsAdapter;
  private readonly reporter: ActionReporter;

  constructor(actions: CreepActionsAdapter, reporter: ActionReporter) {
    this.actions = actions;
    this.reporter = reporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { ticket } = context;
    if (ticket?.type !== TicketType.Fill) {
      return NodeStatus.Failure;
    }
    const code: ScreepsReturnCode = this.actions.transferEnergy(context.creep.creepName, ticket.targetId);
    // ERR_FULL : un autre creep a rempli la cible juste avant ; le ticket disparaîtra au tick suivant.
    return this.reporter.status(code, CreepAction.TransferEnergy, context, [ERR_FULL]);
  }
}
