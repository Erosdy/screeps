import type { LogFields } from "./log-fields";

const needsQuotes = /[\s="\\]/;

const formatValue = (value: string | number | boolean): string => {
  const text = String(value);
  if (text === "" || needsQuotes.test(text)) {
    // Une ligne par événement : les retours à la ligne (stack traces) sont échappés.
    return `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
  }
  return text;
};

/** Formate des champs en une ligne logfmt : `t=12 lvl=info evt=creep.purged creep=Bob`. */
// Boucle plutôt que `flatMap` : absent de la cible ES2018 du runtime Screeps.
export const formatLogfmt = (fields: LogFields): string => {
  const pairs: string[] = [];
  const keys: string[] = Object.keys(fields);
  for (const key of keys) {
    const value: string | number | boolean | undefined = fields[key];
    if (value !== undefined) {
      pairs.push(`${key}=${formatValue(value)}`);
    }
  }
  return pairs.join(" ");
};
