import { afterEach, describe, expect, it, vi } from "vitest";
import { MetricsSegmentRepositoryImpl } from "../src/metrics/metrics-segment.repository.impl";

describe("MetricsSegmentRepositoryImpl.write", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("écrit dans le segment configuré du RawMemory courant", () => {
    const segments: Record<number, string> = {};
    vi.stubGlobal("RawMemory", { segments });

    new MetricsSegmentRepositoryImpl(90).write("data");

    expect(segments[90]).toBe("data");
  });
});
