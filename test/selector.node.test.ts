import { describe, expect, it } from "vitest";
import { NodeStatus } from "../src/behaviour/node-status";
import { SelectorNode } from "../src/behaviour/selector.node";
import { FakeBehaviourNode } from "./fake-behaviour-node";

describe("SelectorNode", () => {
  it("renvoie le statut du premier enfant qui n'échoue pas, sans exécuter les suivants", () => {
    const calls: string[] = [];
    const selector = new SelectorNode([
      new FakeBehaviourNode("a", NodeStatus.Failure),
      new FakeBehaviourNode("b", NodeStatus.Running),
      new FakeBehaviourNode("c", NodeStatus.Success),
    ]);

    expect(selector.tick(calls)).toBe(NodeStatus.Running);
    expect(calls).toEqual(["a", "b"]);
  });

  it("réussit dès le premier enfant qui réussit", () => {
    const calls: string[] = [];
    const selector = new SelectorNode([
      new FakeBehaviourNode("a", NodeStatus.Success),
      new FakeBehaviourNode("b", NodeStatus.Success),
    ]);

    expect(selector.tick(calls)).toBe(NodeStatus.Success);
    expect(calls).toEqual(["a"]);
  });

  it("échoue si tous les enfants échouent", () => {
    const calls: string[] = [];
    const selector = new SelectorNode([
      new FakeBehaviourNode("a", NodeStatus.Failure),
      new FakeBehaviourNode("b", NodeStatus.Failure),
    ]);

    expect(selector.tick(calls)).toBe(NodeStatus.Failure);
    expect(calls).toEqual(["a", "b"]);
  });

  it("échoue sans enfant", () => {
    expect(new SelectorNode<string[]>([]).tick([])).toBe(NodeStatus.Failure);
  });
});
