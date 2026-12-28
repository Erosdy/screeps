import { describe, expect, it } from "vitest";
import { BuildNeedSource } from "../src/need/build-need.source";

// ids factices : casts sans risque dans un test
describe("BuildNeedSource", () => {
  it("un need par chantier pas encore fini", () => {
    const source = new BuildNeedSource({
      findAll: () => [
        { id: "road" as Id<ConstructionSite>, roomName: "W1N1", missing: 250 },
        { id: "done" as Id<ConstructionSite>, roomName: "W1N1", missing: 0 },
      ],
    });

    expect(source.collect()).toMatchObject([
      { type: "build", targetId: "road", roomName: "W1N1", missing: 250 },
    ]);
  });
});
