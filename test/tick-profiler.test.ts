import { describe, expect, it } from "vitest";
import { ProfileSection } from "../src/kernel/profile-section";
import { TickProfiler } from "../src/kernel/tick-profiler";
import { FakeCpuClock } from "./fake-cpu-clock";

describe("TickProfiler", () => {
  it("mesure chaque section et le total du tick", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    clock.advance(0.5); // overhead avant la boucle

    profiler.beginTick();
    profiler.measure(ProfileSection.MemoryParse, () => {
      clock.advance(2);
    });
    profiler.measure(ProfileSection.PurgeDeadCreeps, () => {
      clock.advance(1);
    });
    clock.advance(0.25);
    profiler.endTick();

    expect(profiler.lastTick()).toEqual({
      sections: { [ProfileSection.MemoryParse]: 2, [ProfileSection.PurgeDeadCreeps]: 1 },
      total: 3.75,
    });
  });

  it("mesure une section qui lève une exception, puis la propage", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    profiler.beginTick();

    expect(() => {
      profiler.measure(ProfileSection.MemoryParse, () => {
        clock.advance(3);
        throw new Error("kaboom");
      });
    }).toThrow("kaboom");
    profiler.endTick();

    expect(profiler.lastTick()?.sections).toEqual({ [ProfileSection.MemoryParse]: 3 });
  });

  it("repart de zéro à chaque tick et n'expose que le dernier tick terminé", () => {
    const clock = new FakeCpuClock();
    const profiler = new TickProfiler(clock);
    expect(profiler.lastTick()).toBeUndefined();

    profiler.beginTick();
    profiler.measure(ProfileSection.MemoryParse, () => {
      clock.advance(1);
    });
    profiler.endTick();
    profiler.beginTick();
    profiler.measure(ProfileSection.PurgeDeadCreeps, () => {
      clock.advance(1);
    });

    expect(profiler.lastTick()?.sections).toEqual({ [ProfileSection.MemoryParse]: 1 });
    profiler.endTick();
    expect(profiler.lastTick()?.sections).toEqual({ [ProfileSection.PurgeDeadCreeps]: 1 });
  });
});
