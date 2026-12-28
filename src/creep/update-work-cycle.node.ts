import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { CreepContext } from "./creep-context";
import type { WorkCycleService } from "./work-cycle.service";

/**
 * Bascule le trajet du creep : plein, il part livrer ; vide, il a fini et repart récolter.
 * Met à jour le contexte pour que la suite du tree voie la bascule dès ce tick. Réussit toujours.
 */
export class UpdateWorkCycleNode implements BehaviourNode<CreepContext> {
  private readonly workCycleService: WorkCycleService;

  constructor(workCycleService: WorkCycleService) {
    this.workCycleService = workCycleService;
  }

  tick(context: CreepContext): NodeStatus {
    const { creep } = context;
    const isFull = creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;
    if (!creep.working && isFull) {
      this.workCycleService.startDelivery(creep.creepName, context.ticket?.id);
      context.creep = { ...creep, working: true, sourceId: undefined };
      return NodeStatus.Success;
    }
    if (creep.working && creep.energy === 0) {
      this.workCycleService.finishTrip(creep.creepName, context.ticket?.id);
      context.creep = { ...creep, working: false, ticketId: undefined };
      context.ticket = undefined;
    }
    return NodeStatus.Success;
  }
}
