import { describe, expect, it } from "vitest";
import { TickProfiler } from "../src/kernel/tick-profiler";
import { FakeCpuClock } from "./fake-cpu-clock";

describe("TickProfiler", () => {
  it("mesure chaque section et le total du tick", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    clock.advance(0.5); // overhead avant la boucle

    profiler.beginTick();
    profiler.measure("memory.parse", () => {
      clock.advance(2);
    });
    profiler.measure("purge", () => {
      clock.advance(1);
    });
    clock.advance(0.25);
    profiler.endTick();

    expect(profiler.lastTick()).toEqual({ sections: { "memory.parse": 2, purge: 1 }, total: 3.75 });
  });

  it("mesure une section qui lève une exception, puis la propage", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    profiler.beginTick();

    expect(() => {
      profiler.measure("boom", () => {
        clock.advance(3);
        throw new Error("kaboom");
      });
    }).toThrow("kaboom");
    profiler.endTick();

    expect(profiler.lastTick()?.sections).toEqual({ boom: 3 });
  });

  it("repart de zéro à chaque tick et n'expose que le dernier tick terminé", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    expect(profiler.lastTick()).toBeUndefined();

    profiler.beginTick();
    profiler.measure("a", () => {
      clock.advance(1);
    });
    profiler.endTick();
    profiler.beginTick();
    profiler.measure("b", () => {
      clock.advance(1);
    });

    expect(profiler.lastTick()?.sections).toEqual({ a: 1 });
    profiler.endTick();
    expect(profiler.lastTick()?.sections).toEqual({ b: 1 });
  });
});
