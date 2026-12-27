import { configs } from "./configs.ts";
import { playTrial } from "./play-trial.ts";
import type { ConfigSummary } from "./ranking.ts";
import { computeGap, rankConfigs, summarizeConfig } from "./ranking.ts";
import type { TrialRoom } from "./rooms.ts";
import { rooms } from "./rooms.ts";
import type { TrialResult } from "./trial-result.ts";

// Joue chaque config dans chaque room, puis affiche le classement des configs.

const DEFAULT_MAX_TICKS = 5000;

type Row = Record<string, string | number>;

const formatShare = (share: number): string => `${(share * 100).toFixed(0)} %`;

const formatGap = (gap: number | undefined): string => {
  if (gap === undefined) {
    return "-";
  }
  return `${gap > 0 ? "+" : ""}${(gap * 100).toFixed(1)} %`;
};

const toRoomRow = (result: TrialResult, reference: TrialResult | undefined): Row => ({
  "objectif atteint": result.goalTick ?? "-",
  écart: formatGap(computeGap(result, reference)),
  "route finie": result.roadTick ?? "-",
  "RCL 2": result.rcl2Tick ?? "-",
  idle: formatShare(result.idleShare),
});

/** Le tick d'arrivée, avec l'écart entre parenthèses : « 1355 (-11.1 %) ». */
const formatGoal = (goalTick: number | undefined, gap: number | undefined): string => {
  if (goalTick === undefined) {
    return "-";
  }
  return `${String(goalTick)} (${formatGap(gap)})`;
};

const toRankingRow = (summary: ConfigSummary): Row => {
  const row: Row = { "écart moyen": formatGap(summary.averageGap) };
  for (const [index, room] of rooms.entries()) {
    row[room.name] = formatGoal(summary.goalTicks[index], summary.gaps[index]);
  }
  row["idle moyen"] = formatShare(summary.averageIdleShare);
  return row;
};

const printRoom = (room: TrialRoom, results: readonly TrialResult[]): void => {
  const rows: Record<string, Row> = {};
  for (const [index, config] of configs.entries()) {
    const result: TrialResult | undefined = results[index];
    if (result !== undefined) {
      rows[config.name] = toRoomRow(result, results[0]);
    }
  }
  console.log(`\n${room.name}`);
  console.table(rows);
};

const printRanking = (resultsByRoom: readonly (readonly TrialResult[])[]): void => {
  /** Les parties d'une config, dans l'ordre des rooms. */
  const resultsOf = (configIndex: number): TrialResult[] =>
    resultsByRoom.map((results) => results[configIndex]).filter((result) => result !== undefined);

  const references: TrialResult[] = resultsOf(0);
  const summaries = configs.map((config, index) =>
    summarizeConfig(config.name, resultsOf(index), references),
  );
  const rows: Record<string, Row> = {};
  for (const summary of rankConfigs(summaries)) {
    rows[summary.name] = toRankingRow(summary);
  }
  console.log("\nClassement");
  console.table(rows);
};

const maxTicks = Number(process.argv[2] ?? DEFAULT_MAX_TICKS);
if (!Number.isInteger(maxTicks) || maxTicks <= 0) {
  console.error(`Nombre de ticks invalide : ${String(process.argv[2])}`);
  process.exit(1);
}

console.log(
  `${String(configs.length)} configs dans ${String(rooms.length)} rooms, ${String(maxTicks)} ticks au plus par partie...`,
);
const startedAt = Date.now();
try {
  const resultsByRoom: TrialResult[][] = [];
  // Une room après l'autre : toutes les parties d'un coup satureraient la machine.
  for (const room of rooms) {
    const trials: Promise<TrialResult>[] = configs.map((config) =>
      playTrial({ name: `${config.name} en ${room.name}`, room, overrides: config.overrides, maxTicks }),
    );
    const results: TrialResult[] = await Promise.all(trials);
    printRoom(room, results);
    resultsByRoom.push(results);
  }
  printRanking(resultsByRoom);
  console.log(
    `Terminé en ${((Date.now() - startedAt) / 1000).toFixed(0)} s. Écarts par rapport à la première config, négatif = plus rapide.`,
  );
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
