import type { SegmentTick } from "../src/segment-tick.ts";

/** Tick de segment pour les tests : seul le tick et le CPU changent d'un test à l'autre. */
export const segmentTick = (t: number, cpu = 5, sections: Record<string, number> = {}): SegmentTick => ({
  t,
  cpu: { total: cpu, sections },
  bucket: 9500,
  cpuLimit: 20,
  creeps: 3,
  actions: { "move:0": 2, "move:-11": 1 },
  tickets: { W1N1: { build: { total: 3, assigned: 1 } } },
  rooms: {
    W1N1: {
      rcl: 2,
      progress: 10,
      progressTotal: 45000,
      ticksToDowngrade: 7500,
      downgradeThreshold: 6000,
      energy: 300,
      energyCapacity: 550,
      storedEnergy: 1000,
      storedEnergyCapacity: 2000,
      creepsHarvesting: 2,
      creepsDelivering: 1,
      creepsWaiting: 0,
      creepsTarget: 4,
      spawns: 1,
      hostiles: 2,
      hostileParts: { attack: 3, ranged_attack: 0, heal: 1, work: 0, claim: 0 },
      sources: { src1: { energy: 1200, energyCapacity: 3000, slots: 3, reserved: 2 } },
    },
  },
});
