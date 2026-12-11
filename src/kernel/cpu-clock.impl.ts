import type { CpuClock } from "./cpu-clock";

export class CpuClockImpl implements CpuClock {
  used(): number {
    return Game.cpu.getUsed();
  }
}
