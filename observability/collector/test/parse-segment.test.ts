import { describe, expect, it } from "vitest";
import { parseSegment } from "../src/parse-segment.ts";
import { segmentTick } from "./segment-ticks.ts";

describe("parseSegment", () => {
  it("lit les ticks du format v1", () => {
    const ticks = [segmentTick(10), segmentTick(11)];
    expect(parseSegment(JSON.stringify({ v: 1, ticks }))).toEqual(ticks);
  });

  it("rend une liste vide pour un segment jamais écrit", () => {
    expect(parseSegment("")).toEqual([]);
  });

  it("refuse une autre version du format", () => {
    expect(() => parseSegment(JSON.stringify({ v: 2, ticks: [] }))).toThrow("version 2");
  });

  it("refuse un tick mal formé", () => {
    expect(() => parseSegment(JSON.stringify({ v: 1, ticks: [{ t: "10" }] }))).toThrow("tick mal formé");
  });
});
