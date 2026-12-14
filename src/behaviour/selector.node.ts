import type { BehaviourNode } from "./behaviour-node";
import { NodeStatus } from "./node-status";

/**
 * « Essayer dans l'ordre » : exécute les enfants jusqu'au premier qui n'échoue pas et renvoie
 * son statut. Échoue si tous les enfants échouent.
 */
export class SelectorNode<C> implements BehaviourNode<C> {
  private readonly children: readonly BehaviourNode<C>[];

  constructor(children: readonly BehaviourNode<C>[]) {
    this.children = children;
  }

  tick(context: C): NodeStatus {
    for (const child of this.children) {
      const status: NodeStatus = child.tick(context);
      if (status !== NodeStatus.Failure) {
        return status;
      }
    }
    return NodeStatus.Failure;
  }
}
