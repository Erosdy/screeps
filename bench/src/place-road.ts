import type { Bot } from "screeps-server-mockup";

/**
 * Jouée dans la console du bot, comme on le ferait à la main : le jeu calcule le chemin et
 * vérifie les emplacements. Renvoie le nombre de cases de la route.
 */
const PLACE_ROAD_COMMAND = `(() => {
  const spawn = Object.values(Game.spawns)[0];
  const source = spawn.pos.findClosestByPath(FIND_SOURCES);
  const path = spawn.pos.findPathTo(source, { ignoreCreeps: true, range: 1 });
  for (const step of path) {
    const code = spawn.room.createConstructionSite(step.x, step.y, STRUCTURE_ROAD);
    if (code !== OK) throw new Error("createConstructionSite : " + code);
  }
  return path.length;
})()`;

/** Pose au prochain tick les chantiers de la route entre le spawn et sa source la plus proche. Joue ce tick. */
export const placeRoad = async (bot: Bot, playTick: () => Promise<unknown>): Promise<number> => {
  const results: string[] = [];
  const onConsole = (_lines: string[], commandResults: string[]): void => {
    results.push(...commandResults);
  };
  bot.on("console", onConsole);
  await bot.console(PLACE_ROAD_COMMAND);
  await playTick();
  bot.off("console", onConsole);

  const roadLength = Number(results[0]);
  if (!Number.isInteger(roadLength) || roadLength === 0) {
    throw new Error(`La route n'a pas pu être posée (réponse de la console : ${String(results[0])})`);
  }
  return roadLength;
};
