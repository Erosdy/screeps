/** Un creep sorti du spawn, à la fin d'un tick. */
export interface CreepSnapshot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly energy: number;
  readonly fatigue: number;
}

/** Ce qu'on relève dans la room à la fin d'un tick. */
export interface TickSnapshot {
  readonly tick: number;
  readonly rcl: number;
  readonly creeps: readonly CreepSnapshot[];
}

/** Les indicateurs d'une partie. */
export interface TrialResult {
  /** Mètre étalon du RCL 1 : le tick où le RCL 2 est atteint. Le plus petit gagne, absent si jamais atteint. */
  readonly goalTick: number | undefined;
  /** Part du temps des creeps passée sans rien faire, de 0 à 1. Pour information, ne départage pas les configs. */
  readonly idleShare: number;
}

/** Vrai quand la partie peut s'arrêter. */
export const isGoalReached = (snapshot: TickSnapshot): boolean => snapshot.rcl >= 2;

/**
 * Un creep est inactif s'il n'a ni bougé ni changé d'énergie alors qu'il pouvait bouger. Récolter,
 * construire, améliorer et livrer changent tous l'énergie portée.
 */
const isIdle = (before: CreepSnapshot, after: CreepSnapshot): boolean =>
  before.x === after.x && before.y === after.y && before.energy === after.energy && before.fatigue === 0;

const computeIdleShare = (snapshots: readonly TickSnapshot[]): number => {
  let creepTicks = 0;
  let idleTicks = 0;
  let previousCreeps = new Map<string, CreepSnapshot>();
  for (const { creeps } of snapshots) {
    for (const creep of creeps) {
      const before: CreepSnapshot | undefined = previousCreeps.get(creep.id);
      if (before === undefined) {
        continue;
      }
      creepTicks += 1;
      if (isIdle(before, creep)) {
        idleTicks += 1;
      }
    }
    previousCreeps = new Map(creeps.map((creep) => [creep.id, creep]));
  }
  return creepTicks === 0 ? 0 : idleTicks / creepTicks;
};

/** Calcule les indicateurs d'une partie à partir de ses ticks, dans l'ordre. */
export const computeTrialResult = (snapshots: readonly TickSnapshot[]): TrialResult => ({
  goalTick: snapshots.find(isGoalReached)?.tick,
  idleShare: computeIdleShare(snapshots),
});
