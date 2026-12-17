import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { SpawnContext } from "./spawn-context";
import { workerBodyFor } from "./worker-body";

/**
 * Condition : la room a l'énergie du prochain creep. Sinon le spawn attend : les tickets fill
 * des creeps remplissent spawns et extensions.
 */
export class HasEnoughEnergyNode implements BehaviourNode<SpawnContext> {
  tick(context: SpawnContext): NodeStatus {
    const { parts, cost } = workerBodyFor(context);
    const affordable = parts.length > 0 && cost <= context.spawn.energyAvailable;
    return affordable ? NodeStatus.Success : NodeStatus.Failure;
  }
}
