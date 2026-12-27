import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { TrialConfig } from "./configs.ts";
import type { TrialRoom } from "./rooms.ts";
import type { TrialResult } from "./trial-result.ts";

/** Ce qu'il faut pour jouer une partie. */
export interface Trial {
  /** Pour s'y retrouver si la partie échoue. */
  readonly name: string;
  readonly room: TrialRoom;
  readonly overrides: TrialConfig["overrides"];
  readonly maxTicks: number;
}

const FIRST_PORT = 21025;
let nextPort = FIRST_PORT;

/** Joue une partie dans son propre processus, sur son propre port. */
export const playTrial = (trial: Trial): Promise<TrialResult> =>
  new Promise((resolve, reject) => {
    const script = fileURLToPath(new URL("run-trial.ts", import.meta.url));
    const child = fork(script, [
      String(nextPort++),
      String(trial.maxTicks),
      JSON.stringify(trial.room),
      JSON.stringify(trial.overrides),
    ]);
    // `run-trial.ts` n'envoie qu'un seul message : ses indicateurs.
    child.on("message", (result) => {
      resolve(result as TrialResult);
    });
    // Sans effet si les indicateurs sont déjà arrivés.
    child.on("exit", () => {
      reject(new Error(`La partie « ${trial.name} » a échoué, voir l'erreur au-dessus`));
    });
  });
