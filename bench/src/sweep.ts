import { writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { playTrial } from "./play-trial.ts";
import { buildScenarioRoom } from "./scenario-room.ts";
import type { Scenario } from "./scenarios.ts";
import { sweeps } from "./scenarios.ts";
import { renderSweepPage } from "./sweep-page.ts";
import type { SweepSummary } from "./sweep-summary.ts";
import { summarizeSweep } from "./sweep-summary.ts";
import { formatTable, toSweepTable } from "./sweep-table.ts";
import type { TrialResult } from "./trial-result.ts";

// Fait varier un paramètre à la fois et mesure son effet sur le tick d'arrivée.

const MAX_TICKS = 5000;
const QUARTER_TURNS = [0, 1, 2, 3];
/** Une partie occupe environ un cœur et 400 Mo. */
const PARALLEL_TRIALS = Math.min(8, availableParallelism());
const PAGE_PATH = "/out/sweep.html";

const keyOf = (scenario: Scenario): string => JSON.stringify(scenario);

/** La room témoin sert à plusieurs paramètres : chaque scénario ne se joue qu'une fois. */
const findDistinctScenarios = (): Scenario[] => {
  const scenarios = new Map<string, Scenario>();
  for (const sweep of sweeps) {
    for (const { scenario } of sweep.curves.flatMap((curve) => curve.points)) {
      scenarios.set(keyOf(scenario), scenario);
    }
  }
  return [...scenarios.values()];
};

const playAll = async (scenarios: readonly Scenario[]): Promise<Map<string, TrialResult[]>> => {
  const resultsByKey = new Map<string, TrialResult[]>();
  const queue = scenarios.flatMap((scenario) =>
    QUARTER_TURNS.map((quarterTurns) => ({ scenario, quarterTurns })),
  );
  const total = queue.length;
  let done = 0;

  const work = async (): Promise<void> => {
    for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
      const { scenario, quarterTurns } = next;
      const key = keyOf(scenario);
      const result: TrialResult = await playTrial({
        name: `${key}, ${String(quarterTurns)} quarts de tour`,
        room: { ...buildScenarioRoom(scenario.terrain, quarterTurns), hasRoad: scenario.hasRoad },
        overrides: scenario.overrides,
        maxTicks: MAX_TICKS,
      });
      resultsByKey.set(key, [...(resultsByKey.get(key) ?? []), result]);
      done += 1;
      if (done % 10 === 0) {
        console.log(`${String(done)} parties sur ${String(total)}`);
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL_TRIALS }, work));
  return resultsByKey;
};

const startedAt = Date.now();
try {
  const scenarios: Scenario[] = findDistinctScenarios();
  console.log(
    `${String(scenarios.length)} scénarios joués ${String(QUARTER_TURNS.length)} fois, ${String(PARALLEL_TRIALS)} parties à la fois...`,
  );
  const resultsByKey = await playAll(scenarios);
  const summaries: SweepSummary[] = sweeps.map((sweep) =>
    summarizeSweep(sweep, (scenario) => resultsByKey.get(keyOf(scenario)) ?? []),
  );
  for (const summary of summaries) {
    console.log(`\n${formatTable(toSweepTable(summary))}`);
  }
  await writeFile(PAGE_PATH, renderSweepPage(summaries));
  console.log(
    `\nTerminé en ${((Date.now() - startedAt) / 1000).toFixed(0)} s. Ticks : médiane (minimum à maximum). Courbes dans bench/out/sweep.html.`,
  );
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
