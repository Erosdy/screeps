import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { SpawnContext } from "./spawn-context";

/** Condition : le spawn a un ticket à exécuter ce tick. */
export class HasSpawnTicketNode implements BehaviourNode<SpawnContext> {
  tick(context: SpawnContext): NodeStatus {
    return context.ticket === undefined ? NodeStatus.Failure : NodeStatus.Success;
  }
}
