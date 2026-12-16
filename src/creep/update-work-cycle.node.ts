import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { CreepContext } from "./creep-context";
import type { WorkCycleService } from "./work-cycle.service";

/**
 * Bascule le trajet du creep : plein, il part livrer ; vide, il a fini et repart récolter.
 * Met à jour le contexte pour que la suite du tree voie la bascule dès ce tick. Réussit toujours.
 */
export class UpdateWorkCycleNode implements BehaviourNode<CreepContext> {
  private readonly workCycle: WorkCycleService;

  constructor(workCycle: WorkCycleService) {
    this.workCycle = workCycle;
  }

  tick(context: CreepContext): NodeStatus {
    const { creep } = context;
    const isFull = creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;
    if (!context.working && isFull) {
      this.workCycle.startDelivery(creep.creepName, context.ticket?.id);
      context.working = true;
      return NodeStatus.Success;
    }
    if (context.working && creep.energy === 0) {
      this.workCycle.finishTrip(creep.creepName, context.ticket?.id);
      context.working = false;
      context.ticket = undefined;
    }
    return NodeStatus.Success;
  }
}
