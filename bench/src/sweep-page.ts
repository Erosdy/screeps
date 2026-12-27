import type { CurveSummary, SweepSummary } from "./sweep-summary.ts";
import { toSweepTable } from "./sweep-table.ts";

// Une page autonome, sans script ni dépendance : une courbe et son tableau par paramètre.

const WIDTH = 640;
const HEIGHT = 300;
const MARGIN = { top: 16, right: 24, bottom: 44, left: 56 };
const Y_TICK_COUNT = 5;

const STYLE = `
:root { color-scheme: light dark; --surface: #ffffff; --text: #191919; --muted: #666666; --grid: #e6e6e6; --series-1: #257de0; --series-2: #f47230; --series-3: #00b894; }
@media (prefers-color-scheme: dark) { :root { --surface: #191919; --text: #efefef; --muted: #9c9c9c; --grid: #383838; --series-1: #338ced; --series-2: #e76624; --series-3: #00a888; } }
body { margin: 0 auto; max-width: 720px; padding: 32px 16px; background: var(--surface); color: var(--text); font: 15px/1.5 system-ui, sans-serif; }
h1 { font-size: 24px; } h2 { font-size: 18px; margin: 48px 0 8px; }
p { color: var(--muted); }
svg { display: block; width: 100%; height: auto; }
svg text { fill: var(--muted); font-size: 12px; }
.grid { stroke: var(--grid); }
.line { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.range { stroke-width: 2; opacity: 0.45; }
.dot { stroke: var(--surface); stroke-width: 2; }
.hit { fill: transparent; } .hit:hover { fill: var(--muted); fill-opacity: 0.1; }
.legend { display: flex; gap: 20px; margin: 0 0 4px; color: var(--text); }
.key { display: inline-block; width: 16px; height: 2px; margin-right: 6px; vertical-align: middle; }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { padding: 4px 16px 4px 0; text-align: left; white-space: nowrap; border-bottom: 1px solid var(--grid); }
th { font-weight: 600; }
`;

const escapeHtml = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** Trois couleurs, distinguables deux à deux par un daltonien. Au-delà, mieux vaut deux graphiques. */
const colorOf = (curveIndex: number): string => `var(--series-${String((curveIndex % 3) + 1)})`;

/** Un pas rond (1, 2 ou 5 fois une puissance de 10) pour graduer l'axe. */
const niceStep = (max: number): number => {
  const rough = max / Y_TICK_COUNT;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 5].find((candidate) => candidate * magnitude >= rough) ?? 10;
  return factor * magnitude;
};

const renderCurve = (
  curve: CurveSummary,
  color: string,
  toX: (x: number) => number,
  toY: (tick: number) => number,
): string => {
  const marks: string[] = [];
  const path: string[] = [];
  for (const { x, ticks } of curve.points) {
    if (ticks === undefined) {
      continue;
    }
    const cx = toX(x).toFixed(1);
    const cy = toY(ticks.median).toFixed(1);
    path.push(`${cx},${cy}`);
    marks.push(
      `<line class="range" stroke="${color}" x1="${cx}" x2="${cx}" y1="${toY(ticks.min).toFixed(1)}" y2="${toY(ticks.max).toFixed(1)}"/>`,
      `<circle class="dot" fill="${color}" cx="${cx}" cy="${cy}" r="5"/>`,
    );
  }
  return `<polyline class="line" stroke="${color}" points="${path.join(" ")}"/>${marks.join("")}`;
};

const renderChart = (summary: SweepSummary): string => {
  const points = summary.curves.flatMap((curve) => curve.points);
  const xs: number[] = [...new Set(points.map((point) => point.x))].sort((a, b) => a - b);
  const maxTick = Math.max(1, ...points.map((point) => point.ticks?.max ?? 0));
  const step = niceStep(maxTick);
  const top = Math.ceil(maxTick / step) * step;
  const minX = xs[0] ?? 0;
  const spanX = (xs.at(-1) ?? 1) - minX || 1;
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const toX = (x: number): number => MARGIN.left + 16 + ((x - minX) / spanX) * (plotWidth - 32);
  const toY = (tick: number): number => MARGIN.top + (1 - tick / top) * plotHeight;

  const parts: string[] = [];
  for (let tick = 0; tick <= top; tick += step) {
    const y = toY(tick).toFixed(1);
    parts.push(
      `<line class="grid" x1="${String(MARGIN.left)}" x2="${String(WIDTH - MARGIN.right)}" y1="${y}" y2="${y}"/>`,
      `<text x="${String(MARGIN.left - 8)}" y="${y}" text-anchor="end" dominant-baseline="middle">${tick.toFixed(0)}</text>`,
    );
  }
  for (const x of xs) {
    parts.push(
      `<text x="${toX(x).toFixed(1)}" y="${String(HEIGHT - MARGIN.bottom + 18)}" text-anchor="middle">${String(x)}</text>`,
    );
  }
  parts.push(
    `<text x="${String(MARGIN.left + plotWidth / 2)}" y="${String(HEIGHT - 6)}" text-anchor="middle">${escapeHtml(summary.name)}</text>`,
  );
  for (const [index, curve] of summary.curves.entries()) {
    parts.push(renderCurve(curve, colorOf(index), toX, toY));
  }
  // Au survol d'une valeur, l'infobulle du navigateur donne toutes les courbes.
  for (const x of xs) {
    const lines = summary.curves.map((curve) => {
      const median = curve.points.find((point) => point.x === x)?.ticks?.median;
      return `${curve.name} : ${median?.toFixed(0) ?? "-"} ticks`;
    });
    parts.push(
      `<rect class="hit" x="${(toX(x) - 14).toFixed(1)}" y="${String(MARGIN.top)}" width="28" height="${String(plotHeight)}"><title>${escapeHtml([`${summary.name} : ${String(x)}`, ...lines].join("\n"))}</title></rect>`,
    );
  }
  return `<svg viewBox="0 0 ${String(WIDTH)} ${String(HEIGHT)}" role="img" aria-label="Ticks selon ${escapeHtml(summary.name)}">${parts.join("")}</svg>`;
};

const renderLegend = (summary: SweepSummary): string => {
  if (summary.curves.length === 1) {
    return "";
  }
  const items = summary.curves.map(
    (curve, index) =>
      `<span><span class="key" style="background:${colorOf(index)}"></span>${escapeHtml(curve.name)}</span>`,
  );
  return `<div class="legend">${items.join("")}</div>`;
};

const renderTable = (summary: SweepSummary): string => {
  const table = toSweepTable(summary);
  const head = table.columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
  const body = table.rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("");
  return `<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
};

/** La page complète, un graphique et un tableau par paramètre. */
export const renderSweepPage = (summaries: readonly SweepSummary[]): string => {
  const sections = summaries.map(
    (summary) =>
      `<section><h2>Selon : ${escapeHtml(summary.name)}</h2>${renderLegend(summary)}${renderChart(summary)}${renderTable(summary)}</section>`,
  );
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Banc d'essai : un paramètre à la fois</title>
<style>${STYLE}</style>
</head>
<body>
<h1>Un paramètre à la fois</h1>
<p>Tick où l'objectif du RCL 1 est atteint : le plus bas est le plus rapide. Le point est la médiane, le trait vertical va de la partie la plus rapide à la plus lente. Un point manque quand une partie a raté l'objectif.</p>
${sections.join("\n")}
</body>
</html>
`;
};
