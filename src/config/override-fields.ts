/**
 * Lecture de `Memory.config`, saisi à la main dans la console : chaque champ absent ou invalide
 * retombe sur sa valeur par défaut au lieu de casser le bot.
 */
const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** La sous-section `section[key]`, ou un objet vide si elle n'est pas un objet. */
export const overrideRecord = (
  section: Readonly<Record<string, unknown>>,
  key: string,
): Readonly<Record<string, unknown>> => {
  const value: unknown = section[key];
  return isRecord(value) ? value : {};
};

/** La section `Memory.config[name]`, ou un objet vide si elle n'est pas un objet. */
export const overrideSection = (name: string): Readonly<Record<string, unknown>> => {
  const config: unknown = Memory.config;
  return isRecord(config) ? overrideRecord(config, name) : {};
};

/** Le nombre `section[key]` s'il est fini et valide, sinon `fallback`. */
export const overrideNumber = (
  section: Readonly<Record<string, unknown>>,
  key: string,
  fallback: number,
  isValid: (value: number) => boolean,
): number => {
  const value: unknown = section[key];
  return typeof value === "number" && Number.isFinite(value) && isValid(value) ? value : fallback;
};
