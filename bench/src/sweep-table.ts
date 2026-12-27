import type { PointSummary, SweepSummary } from "./sweep-summary.ts";

/** Un tableau prêt à afficher, dans la console comme dans la page. */
export interface SweepTable {
  readonly columns: readonly string[];
  /** Une ligne par valeur du paramètre, dans l'ordre des colonnes. */
  readonly rows: readonly (readonly string[])[];
}

const formatTicks = (point: PointSummary): string => {
  if (point.ticks === undefined) {
    return "-";
  }
  const { median, min, max } = point.ticks;
  return `${median.toFixed(0)} (${String(min)} à ${String(max)})`;
};

const formatGap = (point: PointSummary): string => {
  if (point.gap === undefined) {
    return "-";
  }
  const sign = point.gap > 0 ? "+" : "";
  const doubt = point.isGapClear ? "" : ", incertain";
  return `${sign}${(point.gap * 100).toFixed(1)} %${doubt}`;
};

const formatIdle = (point: PointSummary): string => `${(point.averageIdleShare * 100).toFixed(0)} %`;

/** Une ligne par valeur du paramètre et, pour chaque courbe, ses ticks, son écart et son idle. */
export const toSweepTable = (summary: SweepSummary): SweepTable => {
  const hasSingleCurve = summary.curves.length === 1;
  const columns: string[] = [summary.name];
  for (const [index, curve] of summary.curves.entries()) {
    columns.push(hasSingleCurve ? "ticks" : curve.name);
    // La première de plusieurs courbes est la référence : elle n'a pas d'écart.
    if (hasSingleCurve || index > 0) {
      columns.push("écart");
    }
    columns.push("idle");
  }

  const rows: string[][] = [];
  for (const [pointIndex, { x }] of (summary.curves[0]?.points ?? []).entries()) {
    const row: string[] = [String(x)];
    for (const [curveIndex, curve] of summary.curves.entries()) {
      const point: PointSummary | undefined = curve.points[pointIndex];
      if (point === undefined) {
        continue;
      }
      row.push(formatTicks(point));
      if (hasSingleCurve || curveIndex > 0) {
        row.push(formatGap(point));
      }
      row.push(formatIdle(point));
    }
    rows.push(row);
  }
  return { columns, rows };
};

/** Le tableau en texte aligné : `console.table` réordonnerait les lignes et exige des colonnes uniques. */
export const formatTable = (table: SweepTable): string => {
  const lines: (readonly string[])[] = [table.columns, ...table.rows];
  const widths = table.columns.map((_, index) =>
    Math.max(...lines.map((line) => (line[index] ?? "").length)),
  );
  return lines
    .map((line) =>
      line
        .map((cell, index) => cell.padEnd(widths[index] ?? 0))
        .join("  ")
        .trimEnd(),
    )
    .join("\n");
};
