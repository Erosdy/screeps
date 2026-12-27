/** Ce qu'on relève dans la room à la fin d'un tick. */
export interface TickSnapshot {
  readonly tick: number;
  readonly rcl: number;
  /** Cases de route construites, chantiers non compris. */
  readonly roads: number;
}

/** Les indicateurs d'une partie : un tick absent veut dire que l'étape n'a pas été atteinte. */
export interface TrialResult {
  /** Mètre étalon du RCL 1 : le tick où la route est finie et le RCL 2 atteint. Le plus petit gagne. */
  readonly goalTick: number | undefined;
  readonly roadTick: number | undefined;
  readonly rcl2Tick: number | undefined;
}

const isRoadDone = (snapshot: TickSnapshot, roadLength: number): boolean => snapshot.roads >= roadLength;
const isRcl2Reached = (snapshot: TickSnapshot): boolean => snapshot.rcl >= 2;

/** Vrai quand la partie peut s'arrêter. */
export const isGoalReached = (snapshot: TickSnapshot, roadLength: number): boolean =>
  isRoadDone(snapshot, roadLength) && isRcl2Reached(snapshot);

/** Calcule les indicateurs d'une partie à partir de ses ticks, dans l'ordre. */
export const computeTrialResult = (snapshots: readonly TickSnapshot[], roadLength: number): TrialResult => ({
  goalTick: snapshots.find((snapshot) => isGoalReached(snapshot, roadLength))?.tick,
  roadTick: snapshots.find((snapshot) => isRoadDone(snapshot, roadLength))?.tick,
  rcl2Tick: snapshots.find(isRcl2Reached)?.tick,
});
