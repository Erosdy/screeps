import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { rangeBetween } from "../map/range";
import type { CreepTicket } from "../ticket/ticket";
import { TicketType } from "../ticket/ticket-type";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Portée de l'action de chaque type de ticket : `transfer` au contact, `build` et `upgradeController` à 3. */
const TARGET_RANGE: Readonly<Record<CreepTicket["type"], number>> = {
  [TicketType.Fill]: 1,
  [TicketType.Build]: 3,
  [TicketType.Upgrade]: 3,
};

/** Va à portée de la cible du ticket. Réussit une fois à portée, échoue sans ticket ni cible. */
export class MoveToTargetNode implements BehaviourNode<CreepContext> {
  private readonly creepActionsAdapter: CreepActionsAdapter;
  private readonly actionReporter: ActionReporter;

  constructor(creepActionsAdapter: CreepActionsAdapter, actionReporter: ActionReporter) {
    this.creepActionsAdapter = creepActionsAdapter;
    this.actionReporter = actionReporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { ticket, target, creep } = context;
    if (ticket === undefined || target === undefined) {
      return NodeStatus.Failure;
    }
    const range: number = TARGET_RANGE[ticket.type];
    if (rangeBetween(creep.pos, target) <= range) {
      return NodeStatus.Success;
    }
    const code: ScreepsReturnCode = this.creepActionsAdapter.moveTo(creep.creepName, target, range);
    return this.actionReporter.status(code, CreepAction.Move, context);
  }
}
