import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { Logger } from "../log/logger";
import { rangeBetween } from "../map/range";
import type { CreepTicket } from "../ticket/ticket";
import { TicketType } from "../ticket/ticket-type";
import { actionStatus } from "./action-status";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/** Portée de l'action de chaque type de ticket : `transfer` au contact, `upgradeController` à 3. */
const TARGET_RANGE: Readonly<Record<CreepTicket["type"], number>> = {
  [TicketType.Fill]: 1,
  [TicketType.Upgrade]: 3,
};

/** Va à portée de la cible du ticket. Réussit une fois à portée, échoue sans ticket ni cible. */
export class MoveToTargetNode implements BehaviourNode<CreepContext> {
  private readonly actions: CreepActionsAdapter;
  private readonly log: Logger;

  constructor(actions: CreepActionsAdapter, log: Logger) {
    this.actions = actions;
    this.log = log;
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
    const code: ScreepsReturnCode = this.actions.moveTo(creep.creepName, target, range);
    return actionStatus(code, CreepAction.Move, context, this.log);
  }
}
