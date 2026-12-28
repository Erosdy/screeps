import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { CreepContext } from "./creep-context";

/** Condition : le creep est dans la moitié « récolter » de son trajet. */
export class IsHarvestingNode implements BehaviourNode<CreepContext> {
  tick(context: CreepContext): NodeStatus {
    return context.creep.working ? NodeStatus.Failure : NodeStatus.Success;
  }
}
