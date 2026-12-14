import type { BehaviourNode } from "./behaviour-node";
import { NodeStatus } from "./node-status";

/**
 * « Faire dans l'ordre » : exécute les enfants jusqu'au premier qui ne réussit pas et renvoie
 * son statut. Réussit si tous les enfants réussissent.
 */
export class SequenceNode<C> implements BehaviourNode<C> {
  private readonly children: readonly BehaviourNode<C>[];

  constructor(children: readonly BehaviourNode<C>[]) {
    this.children = children;
  }

  tick(context: C): NodeStatus {
    for (const child of this.children) {
      const status: NodeStatus = child.tick(context);
      if (status !== NodeStatus.Success) {
        return status;
      }
    }
    return NodeStatus.Success;
  }
}
