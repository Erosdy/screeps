import type { NodeStatus } from "./node-status";

/**
 * Un nœud de behaviour tree. Les nœuds sont sans état : l'arbre est réévalué depuis la racine
 * à chaque tick, et tout ce dont un nœud a besoin passe par le contexte (le creep et son ticket).
 */
export interface BehaviourNode<C> {
  tick(context: C): NodeStatus;
}
