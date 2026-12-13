import { describe, expect, it } from "vitest";
import { NodeStatus } from "../src/behaviour/node-status";
import { SequenceNode } from "../src/behaviour/sequence.node";
import { FakeBehaviourNode } from "./fake-behaviour-node";

describe("SequenceNode", () => {
  it("réussit si tous les enfants réussissent, dans l'ordre", () => {
    const calls: string[] = [];
    const sequence = new SequenceNode([
      new FakeBehaviourNode("a", NodeStatus.Success),
      new FakeBehaviourNode("b", NodeStatus.Success),
    ]);

    expect(sequence.tick(calls)).toBe(NodeStatus.Success);
    expect(calls).toEqual(["a", "b"]);
  });

  it("s'arrête sur un enfant en cours et renvoie running", () => {
    const calls: string[] = [];
    const sequence = new SequenceNode([
      new FakeBehaviourNode("a", NodeStatus.Success),
      new FakeBehaviourNode("b", NodeStatus.Running),
      new FakeBehaviourNode("c", NodeStatus.Success),
    ]);

    expect(sequence.tick(calls)).toBe(NodeStatus.Running);
    expect(calls).toEqual(["a", "b"]);
  });

  it("s'arrête sur le premier échec et le renvoie", () => {
    const calls: string[] = [];
    const sequence = new SequenceNode([
      new FakeBehaviourNode("a", NodeStatus.Failure),
      new FakeBehaviourNode("b", NodeStatus.Success),
    ]);

    expect(sequence.tick(calls)).toBe(NodeStatus.Failure);
    expect(calls).toEqual(["a"]);
  });

  it("réussit sans enfant", () => {
    expect(new SequenceNode<string[]>([]).tick([])).toBe(NodeStatus.Success);
  });
});
