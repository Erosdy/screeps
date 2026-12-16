import { describe, expect, it } from "vitest";
import { findClosest, rangeBetween } from "../src/map/range";
import type { Position } from "../src/map/position";
import { at } from "./creep-state.fixture";

describe("rangeBetween", () => {
  it("compte la distance à vol d'oiseau, diagonales comprises", () => {
    expect(rangeBetween(at(10, 10), at(13, 11))).toBe(3);
  });

  it("met une autre room plus loin que tout ce qui est dans la room", () => {
    expect(rangeBetween(at(0, 0), at(1, 1, "W2N1"))).toBe(50);
  });
});

describe("findClosest", () => {
  it("renvoie l'élément le plus proche, ou undefined sans élément", () => {
    const items = [
      { name: "far", pos: at(40, 40) },
      { name: "near", pos: at(11, 10) },
    ];

    expect(findClosest(at(10, 10), items)?.name).toBe("near");
    const noItems: { pos: Position }[] = [];
    expect(findClosest(at(10, 10), noItems)).toBeUndefined();
  });
});
