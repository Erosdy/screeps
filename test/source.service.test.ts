import { describe, expect, it } from "vitest";
import type { HarvestSource } from "../src/room/harvest-source";
import { SourceService } from "../src/room/source.service";
import { at } from "./creep-state.fixture";

// ids factices : casts sans risque dans un test
const close: HarvestSource = { id: "close" as Id<Source>, pos: at(12, 10), slots: 1 };
const away: HarvestSource = { id: "away" as Id<Source>, pos: at(30, 10), slots: 2 };
const service = new SourceService({ findAll: () => [close, away] });

describe("SourceService.pickForHarvest", () => {
  it("choisit la source la plus proche qui a une place libre", () => {
    expect(service.pickForHarvest(at(10, 10), [close, away], new Map())?.id).toBe("close");
  });

  it("passe à la suivante quand la plus proche est pleine", () => {
    expect(service.pickForHarvest(at(10, 10), [close, away], new Map([["close", 1]]))?.id).toBe("away");
  });

  it("prend la plus proche quand toutes sont pleines", () => {
    const reserved = new Map([
      ["close", 1],
      ["away", 2],
    ]);
    expect(service.pickForHarvest(at(10, 10), [close, away], reserved)?.id).toBe("close");
  });

  it("ne choisit rien sans source", () => {
    expect(service.pickForHarvest(at(10, 10), [], new Map())).toBeUndefined();
  });
});
