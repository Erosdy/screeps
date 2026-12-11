import type { CpuClock } from "../src/kernel/cpu-clock";

/** Horloge pilotée à la main : `advance` simule du CPU consommé. */
export class FakeCpuClock implements CpuClock {
  private now = 0;

  used(): number {
    return this.now;
  }

  advance(cpu: number): void {
    this.now += cpu;
  }
}
