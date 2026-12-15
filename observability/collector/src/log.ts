type FieldValue = string | number | boolean | undefined;

const needsQuotes = /[\s="\\]/;

const formatValue = (value: string | number | boolean): string => {
  const text = String(value);
  if (text === "" || needsQuotes.test(text)) {
    return `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
  }
  return text;
};

/**
 * Journal du collecteur sur la sortie standard (`docker compose logs collector`), en logfmt comme le bot (ADR 0005).
 * Le collecteur est petit et sans doublure de test : une fonction suffit.
 */
export const log = (
  lvl: "error" | "warn" | "info",
  evt: string,
  fields: Readonly<Record<string, FieldValue>> = {},
): void => {
  const pairs: string[] = [`ts=${new Date().toISOString()}`, `lvl=${lvl}`, `evt=${evt}`];
  const entries: [string, FieldValue][] = Object.entries(fields);
  for (const [key, value] of entries) {
    if (value !== undefined) {
      pairs.push(`${key}=${formatValue(value)}`);
    }
  }
  console.log(pairs.join(" "));
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);
