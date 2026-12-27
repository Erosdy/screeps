import { readFile } from "node:fs/promises";
import type { Bot, RoomObject } from "screeps-server-mockup";
import mockup from "screeps-server-mockup";
import { installRoom } from "./install-room.ts";
import { placeRoad } from "./place-road.ts";
import type { TrialRoom } from "./rooms.ts";
import type { CreepSnapshot, TickSnapshot, TrialResult } from "./trial-result.ts";
import { computeTrialResult, isGoalReached } from "./trial-result.ts";

// Joue une partie dans son propre processus, puis envoie ses indicateurs à `play-trial.ts`.
// Arguments : port du serveur, nombre maximum de ticks, room en JSON, réglages surchargés en JSON.

const BOT_PATH = "/bot/main.js";

const [port = "", maxTicks = "", roomJson = "", overrides = ""] = process.argv.slice(2);
// Écrit par `play-trial.ts`.
const room = JSON.parse(roomJson) as TrialRoom;
const serverPath = `/tmp/trial-${port}`;
const logdir = `${serverPath}/logs`;

const server = new mockup.ScreepsServer({ path: serverPath, logdir, port: Number(port) });

const toCreepSnapshot = (creep: RoomObject): CreepSnapshot => ({
  id: creep._id,
  x: creep.x,
  y: creep.y,
  energy: creep.store?.energy ?? 0,
  fatigue: creep.fatigue ?? 0,
});

const readSnapshot = async (tick: number): Promise<TickSnapshot> => {
  const objects: RoomObject[] = await server.world.roomObjects(room.name);
  const controller: RoomObject | undefined = objects.find((object) => object.type === "controller");
  return {
    tick,
    rcl: controller?.level ?? 0,
    roads: objects.filter((object) => object.type === "road").length,
    creeps: objects
      .filter((object) => object.type === "creep" && object.spawning !== true)
      .map(toCreepSnapshot),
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

const play = async (): Promise<TrialResult> => {
  await server.world.reset();
  await server.world.stubWorld();
  if (room.layout !== undefined) {
    await installRoom(server.world, room.name, room.layout);
  }
  const bot: Bot = await server.world.addBot({
    username: "bench",
    room: room.name,
    ...room.spawn,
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
  // Le premier tick sert à poser la route, le bot y joue déjà.
  const roadLength: number = await placeRoad(bot, () => server.tick());
  let snapshot: TickSnapshot = await readSnapshot(1);
  const snapshots: TickSnapshot[] = [snapshot];
  while (!isGoalReached(snapshot, roadLength) && snapshot.tick < Number(maxTicks)) {
    await server.tick();
    snapshot = await readSnapshot(snapshot.tick + 1);
    snapshots.push(snapshot);
  }

  await checkEngine();
  if (botLines === 0) {
    throw new Error("Le bot n'a rien écrit dans la console : il ne démarre sans doute pas");
  }
  const [firstBotError] = botErrors;
  if (firstBotError !== undefined) {
    throw new Error(`${String(botErrors.length)} erreurs du bot, la première : ${firstBotError}`);
  }
  return computeTrialResult(snapshots, roadLength);
};

let exitCode = 0;
try {
  const result: TrialResult = await play();
  await new Promise((resolve) => process.send?.(result, resolve));
} catch (error: unknown) {
  console.error(error);
  exitCode = 1;
} finally {
  server.stop();
}
// Le mockup garde sa connexion au stockage ouverte : le processus ne s'arrêterait pas seul.
process.exit(exitCode);
