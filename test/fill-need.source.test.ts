import { describe, expect, it } from "vitest";
import { FillNeedSource } from "../src/need/fill-need.source";

const id = (value: string) => value as Id<StructureSpawn>; // id factice : cast sans risque dans un test

describe("FillNeedSource", () => {
  it("émet un need par structure qui n'est pas pleine, et ignore les pleines", () => {
    const source = new FillNeedSource({
      findAll: () => [
        { id: id("spawn1"), roomName: "W1N1", missing: 0 },
        { id: id("ext1"), roomName: "W1N1", missing: 50 },
      ],
    });

    expect(source.collect()).toMatchObject([
      { type: "fill", targetId: "ext1", roomName: "W1N1", missing: 50 },
    ]);
  });
});
