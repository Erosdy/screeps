import { readFile } from "node:fs/promises";
import type { Bot, RoomObject } from "screeps-server-mockup";
import mockup from "screeps-server-mockup";
import type { TickSnapshot } from "./trial-result.ts";
import { computeTrialResult } from "./trial-result.ts";

// Joue une partie dans son propre processus, puis envoie ses indicateurs à `main.ts`.
// Arguments : port du serveur, nombre de ticks, réglages surchargés en JSON.

/** Room fournie par le mockup et case de plaine pour le spawn : le même départ pour toutes les parties. */
const ROOM = "W0N1";
const SPAWN = { x: 22, y: 28 };
const BOT_PATH = "/bot/main.js";

const [port = "", ticks = "", overrides = ""] = process.argv.slice(2);
const serverPath = `/tmp/trial-${port}`;
const logdir = `${serverPath}/logs`;

const server = new mockup.ScreepsServer({ path: serverPath, logdir, port: Number(port) });

const readSnapshot = async (tick: number): Promise<TickSnapshot> => {
  const objects: RoomObject[] = await server.world.roomObjects(ROOM);
  const controller: RoomObject | undefined = objects.find((object) => object.type === "controller");
  const sources: RoomObject[] = objects.filter((object) => object.type === "source");
  return {
    tick,
    rcl: controller?.level ?? 0,
    progress: controller?.progress ?? 0,
    sourceEnergies: sources.map((source) => source.energy ?? 0),
  };
};

/** Une erreur du moteur n'arrête pas la partie mais annule des ticks : les chiffres seraient faux sans prévenir. */
const checkEngine = async (): Promise<void> => {
  const engineLog = await readFile(`${logdir}/engine_processor.log`, "utf8");
  const error: string | undefined = engineLog.split("\n").find((line) => line.includes("Error"));
  if (error !== undefined) {
    throw new Error(`Erreur du moteur : ${error}`);
  }
};

const play = async (): Promise<TickSnapshot[]> => {
  await server.world.reset();
  await server.world.stubWorld();
  const bot: Bot = await server.world.addBot({
    username: "bench",
    room: ROOM,
    ...SPAWN,
    modules: { main: await readFile(BOT_PATH, "utf8") },
  });
  const { env } = await server.world.load();
  await env.set(env.keys.MEMORY + bot.id, `{"config":${overrides}}`);

  const botErrors: string[] = [];
  let botLines = 0;
  bot.on("console", (lines: string[]) => {
    botLines += lines.length;
    botErrors.push(...lines.filter((line) => line.includes("lvl=error")));
  });

  await server.start();
  const snapshots: TickSnapshot[] = [];
  for (let tick = 1; tick <= Number(ticks); tick++) {
    await server.tick();
    snapshots.push(await readSnapshot(tick));
  }

  await checkEngine();
  if (botLines === 0) {
    throw new Error("Le bot n'a rien écrit dans la console : il ne démarre sans doute pas");
  }
  const [firstBotError] = botErrors;
  if (firstBotError !== undefined) {
    throw new Error(`${String(botErrors.length)} erreurs du bot, la première : ${firstBotError}`);
  }
  return snapshots;
};

let exitCode = 0;
try {
  const result = computeTrialResult(await play(), server.constants.CONTROLLER_LEVELS);
  await new Promise((resolve) => process.send?.(result, resolve));
} catch (error: unknown) {
  console.error(error);
  exitCode = 1;
} finally {
  server.stop();
}
// Le mockup garde sa connexion au stockage ouverte : le processus ne s'arrêterait pas seul.
process.exit(exitCode);
