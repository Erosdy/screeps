import type { BehaviourNode } from "../src/behaviour/behaviour-node";
import type { NodeStatus } from "../src/behaviour/node-status";

/** Nœud qui renvoie toujours le même statut et note son nom dans `calls` quand il est exécuté. */
export class FakeBehaviourNode implements BehaviourNode<string[]> {
  private readonly name: string;
  private readonly status: NodeStatus;

  constructor(name: string, status: NodeStatus) {
    this.name = name;
    this.status = status;
  }

  tick(calls: string[]): NodeStatus {
    calls.push(this.name);
    return this.status;
  }
}
