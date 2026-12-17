import { describe, expect, it } from "vitest";
import { ActionCounter } from "../src/metrics/action-counter";

describe("ActionCounter", () => {
  it("compte par action et code, et repart de zéro après chaque vidage", () => {
    const counter = new ActionCounter();
    counter.record("move", -11);
    counter.record("move", -11);
    counter.record("harvest", 0);

    expect(counter.drain()).toEqual({ "move:-11": 2, "harvest:0": 1 });
    expect(counter.drain()).toEqual({});
  });
});
