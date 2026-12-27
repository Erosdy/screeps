import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { TrialConfig } from "./configs.ts";
import { configs } from "./configs.ts";
import type { TrialResult } from "./trial-result.ts";

// Joue une partie par config, en parallèle, puis affiche le tableau comparatif.

const DEFAULT_MAX_TICKS = 5000;
const FIRST_PORT = 21025;

const runTrial = (config: TrialConfig, port: number, maxTicks: number): Promise<TrialResult> =>
  new Promise((resolve, reject) => {
    const script = fileURLToPath(new URL("run-trial.ts", import.meta.url));
    const trial = fork(script, [String(port), String(maxTicks), JSON.stringify(config.overrides)]);
    // `run-trial.ts` n'envoie qu'un seul message : ses indicateurs.
    trial.on("message", (result) => {
      resolve(result as TrialResult);
    });
    // Sans effet si les indicateurs sont déjà arrivés.
    trial.on("exit", () => {
      reject(new Error(`La partie « ${config.name} » a échoué, voir l'erreur au-dessus`));
    });
  });

/** Écart en pourcentage du tick d'arrivée : négatif, la config est plus rapide que la référence. */
const formatGap = (result: TrialResult, reference: TrialResult): string => {
  if (result.goalTick === undefined || reference.goalTick === undefined) {
    return "-";
  }
  const gap = (result.goalTick / reference.goalTick - 1) * 100;
  return `${gap > 0 ? "+" : ""}${gap.toFixed(0)} %`;
};

const toRow = (result: TrialResult, reference: TrialResult): Record<string, string | number> => ({
  "objectif atteint": result.goalTick ?? "-",
  écart: formatGap(result, reference),
  "route finie": result.roadTick ?? "-",
  "RCL 2": result.rcl2Tick ?? "-",
});

const maxTicks = Number(process.argv[2] ?? DEFAULT_MAX_TICKS);
if (!Number.isInteger(maxTicks) || maxTicks <= 0) {
  console.error(`Nombre de ticks invalide : ${String(process.argv[2])}`);
  process.exit(1);
}

console.log(`${String(configs.length)} parties en parallèle, ${String(maxTicks)} ticks au plus...`);
const startedAt = Date.now();
try {
  const results: TrialResult[] = await Promise.all(
    configs.map((config, index) => runTrial(config, FIRST_PORT + index, maxTicks)),
  );
  const [reference] = results;
  const rows: Record<string, Record<string, string | number>> = {};
  for (const [index, config] of configs.entries()) {
    const result: TrialResult | undefined = results[index];
    if (result !== undefined && reference !== undefined) {
      rows[config.name] = toRow(result, reference);
    }
  }
  console.table(rows);
  console.log(
    `Terminé en ${((Date.now() - startedAt) / 1000).toFixed(0)} s. Ticks de jeu ; écart par rapport à la première config.`,
  );
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
