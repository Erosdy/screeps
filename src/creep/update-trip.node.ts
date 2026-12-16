import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { CreepContext } from "./creep-context";
import type { TripService } from "./trip.service";

/**
 * Bascule le trajet du creep : plein, il part livrer ; vide, il a fini et repart récolter.
 * Met à jour le contexte pour que la suite du tree voie la bascule dès ce tick. Réussit toujours.
 */
export class UpdateTripNode implements BehaviourNode<CreepContext> {
  private readonly trip: TripService;

  constructor(trip: TripService) {
    this.trip = trip;
  }

  tick(context: CreepContext): NodeStatus {
    const { creep } = context;
    const isFull = creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;
    if (!context.working && isFull) {
      this.trip.startDelivery(creep.creepName, context.ticket?.id);
      context.working = true;
      return NodeStatus.Success;
    }
    if (context.working && creep.energy === 0) {
      this.trip.finishTrip(creep.creepName, context.ticket?.id);
      context.working = false;
      context.ticket = undefined;
    }
    return NodeStatus.Success;
  }
}
