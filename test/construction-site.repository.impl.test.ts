import { afterEach, describe, expect, it, vi } from "vitest";
import { ConstructionSiteRepositoryImpl } from "../src/room/construction-site.repository.impl";

describe("ConstructionSiteRepositoryImpl.findAll", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("liste nos chantiers avec l'énergie qu'il leur reste", () => {
    vi.stubGlobal("Game", {
      constructionSites: {
        road: { id: "road", pos: { roomName: "W1N1" }, progress: 50, progressTotal: 300 },
      },
    });

    expect(new ConstructionSiteRepositoryImpl().findAll()).toEqual([
      { id: "road", roomName: "W1N1", missing: 250 },
    ]);
  });
});
