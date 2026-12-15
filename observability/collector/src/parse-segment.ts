import type { SegmentTick } from "./segment-tick.ts";

/** Version du format comprise par le collecteur : la même que `FORMAT_VERSION` côté bot. */
const SUPPORTED_VERSION = 1;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Lit le contenu du segment de métriques. Une chaîne vide veut dire que le bot n'a encore rien écrit.
 * Lève une erreur si le format est inattendu : mieux vaut un trou visible dans Grafana que des valeurs fausses.
 */
export const parseSegment = (content: string): SegmentTick[] => {
  if (content === "") {
    return [];
  }
  const parsed: unknown = JSON.parse(content);
  if (!isRecord(parsed)) {
    throw new Error("segment : objet JSON attendu");
  }
  if (parsed["v"] !== SUPPORTED_VERSION) {
    throw new Error(
      `segment : version ${String(parsed["v"])} non gérée (attendu ${String(SUPPORTED_VERSION)})`,
    );
  }
  const ticks: unknown = parsed["ticks"];
  if (!Array.isArray(ticks)) {
    throw new Error("segment : champ ticks absent");
  }
  const result: SegmentTick[] = [];
  for (const tick of ticks) {
    if (
      !isRecord(tick) ||
      typeof tick["t"] !== "number" ||
      !isRecord(tick["cpu"]) ||
      !isRecord(tick["rooms"])
    ) {
      throw new Error("segment : tick mal formé");
    }
    // La structure de tête est vérifiée et la version annonce le reste du format : on fait confiance au bot.
    result.push(tick as unknown as SegmentTick);
  }
  return result;
};
