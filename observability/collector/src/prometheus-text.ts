import type { PrometheusSample } from "./prometheus-sample.ts";

export type PrometheusType = "counter" | "gauge" | "histogram";

const escapeLabel = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");

const formatLabels = (labels: Readonly<Record<string, string>>): string => {
  const pairs: string[] = Object.entries(labels).map(([key, value]) => `${key}="${escapeLabel(value)}"`);
  return pairs.length === 0 ? "" : `{${pairs.join(",")}}`;
};

/**
 * Formate une métrique au format texte de Prometheus. Pour un histogramme, `name` est le nom de base
 * et les échantillons portent déjà leur suffixe (`_bucket`, `_sum`, `_count`) dans `suffix`.
 */
export const renderMetric = (
  name: string,
  type: PrometheusType,
  help: string,
  samples: readonly (PrometheusSample & { readonly suffix?: string })[],
): string => {
  const lines: string[] = [`# HELP ${name} ${help}`, `# TYPE ${name} ${type}`];
  for (const sample of samples) {
    lines.push(`${name}${sample.suffix ?? ""}${formatLabels(sample.labels)} ${String(sample.value)}`);
  }
  return lines.join("\n");
};
