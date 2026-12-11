import { describe, expect, it } from "vitest";
import { Kernel } from "../src/kernel/kernel";
import type { Phase } from "../src/kernel/phase";
import { TickProfiler } from "../src/kernel/tick-profiler";
import { FakeCpuClock } from "./fake-cpu-clock";
import { FakeLogger } from "./fake-logger";

const phase = (name: string, run: () => void): Phase => ({ name, run });

describe("Kernel", () => {
  it("exécute les phases dans l'ordre", () => {
    const calls: string[] = [];
    const kernel = new Kernel(
      [phase("a", () => calls.push("a")), phase("b", () => calls.push("b"))],
      new TickProfiler(new FakeCpuClock()),
      new FakeLogger(),
    );

    kernel.tick();

    expect(calls).toEqual(["a", "b"]);
  });

  it("continue après une phase qui plante et journalise phase.failed", () => {
    const calls: string[] = [];
    const log = new FakeLogger();
    const kernel = new Kernel(
      [
        phase("boom", () => {
          throw new Error("kaboom");
        }),
        phase("after", () => calls.push("after")),
      ],
      new TickProfiler(new FakeCpuClock()),
      log,
    );

    kernel.tick();

    expect(calls).toEqual(["after"]);
    expect(log.events).toHaveLength(1);
    expect(log.events[0]).toMatchObject({
      level: "error",
      event: "phase.failed",
      fields: { phase: "boom", err: "kaboom" },
    });
  });

  it("mesure le CPU de chaque phase, y compris celle qui plante", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    const kernel = new Kernel(
      [
        phase("boom", () => {
          clock.advance(2);
          throw new Error("kaboom");
        }),
        phase("after", () => {
          clock.advance(1);
        }),
      ],
      profiler,
      new FakeLogger(),
    );

    profiler.beginTick();
    kernel.tick();
    profiler.endTick();

    expect(profiler.lastTick()?.sections).toEqual({ boom: 2, after: 1 });
  });
});
