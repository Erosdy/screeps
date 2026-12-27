/** Ce qu'on relève dans la room à la fin d'un tick. */
export interface TickSnapshot {
  readonly tick: number;
  readonly rcl: number;
  /** Points de contrôleur depuis le dernier niveau : repart de zéro à chaque niveau. */
  readonly progress: number;
  /** Énergie restante dans chaque source. */
  readonly sourceEnergies: readonly number[];
}

/** Les indicateurs d'une partie. */
export interface TrialResult {
  /** Indicateur principal : tous les points de contrôleur gagnés depuis le départ. */
  readonly controllerPoints: number;
  /** Premier tick au RCL 2, absent s'il n'a pas été atteint. */
  readonly rcl2Tick: number | undefined;
  /** Part du temps où une source est vide, moyennée sur les sources : haute, elles s'assèchent. */
  readonly emptySourceRatio: number;
}

/** Points à gagner pour quitter chaque niveau : `CONTROLLER_LEVELS` du moteur. */
export type ControllerLevels = Readonly<Record<number, number>>;

const totalPoints = (snapshot: TickSnapshot, levels: ControllerLevels): number => {
  let points = snapshot.progress;
  for (let level = 1; level < snapshot.rcl; level++) {
    points += levels[level] ?? 0;
  }
  return points;
};

const emptySourceRatio = (snapshots: readonly TickSnapshot[]): number => {
  let empty = 0;
  let total = 0;
  for (const snapshot of snapshots) {
    empty += snapshot.sourceEnergies.filter((energy) => energy === 0).length;
    total += snapshot.sourceEnergies.length;
  }
  return total === 0 ? 0 : empty / total;
};

/** Calcule les indicateurs d'une partie à partir de ses ticks, dans l'ordre. */
export const computeTrialResult = (
  snapshots: readonly TickSnapshot[],
  levels: ControllerLevels,
): TrialResult => {
  const last: TickSnapshot | undefined = snapshots.at(-1);
  if (last === undefined) {
    throw new Error("Aucun tick joué : pas d'indicateur à calculer");
  }
  return {
    controllerPoints: totalPoints(last, levels),
    rcl2Tick: snapshots.find((snapshot) => snapshot.rcl >= 2)?.tick,
    emptySourceRatio: emptySourceRatio(snapshots),
  };
};
