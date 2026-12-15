import { renderMetric } from "./prometheus-text.ts";

/** Santé du collecteur lui-même : répond à « pourquoi Grafana n'a plus de données ? ». */
export class CollectorHealth {
  private segmentReadsOk = 0;
  private segmentReadsFailed = 0;
  private lastSegmentReadSeconds = 0;
  private consoleConnected = false;
  private readonly consoleLines = new Map<string, number>();
  private lokiPushFailures = 0;

  segmentRead(nowMs: number): void {
    this.segmentReadsOk++;
    this.lastSegmentReadSeconds = nowMs / 1000;
  }

  segmentReadFailed(): void {
    this.segmentReadsFailed++;
  }

  consoleConnectionChanged(connected: boolean): void {
    this.consoleConnected = connected;
  }

  consoleLinesReceived(source: string, count: number): void {
    this.consoleLines.set(source, (this.consoleLines.get(source) ?? 0) + count);
  }

  lokiPushFailed(): void {
    this.lokiPushFailures++;
  }

  render(): string {
    const blocks: string[] = [
      renderMetric("screeps_collector_segment_reads_total", "counter", "Lectures du segment de métriques", [
        { labels: { result: "ok" }, value: this.segmentReadsOk },
        { labels: { result: "error" }, value: this.segmentReadsFailed },
      ]),
      renderMetric(
        "screeps_collector_last_segment_read_timestamp_seconds",
        "gauge",
        "Heure de la dernière lecture réussie du segment",
        [{ labels: {}, value: this.lastSegmentReadSeconds }],
      ),
      renderMetric("screeps_collector_console_connected", "gauge", "1 si le flux console est connecté", [
        { labels: {}, value: this.consoleConnected ? 1 : 0 },
      ]),
      renderMetric(
        "screeps_collector_console_lines_total",
        "counter",
        "Lignes reçues du flux console, par source (log ou error)",
        [...this.consoleLines].map(([source, value]) => ({ labels: { source }, value })),
      ),
      renderMetric("screeps_collector_loki_push_failures_total", "counter", "Envois vers Loki en échec", [
        { labels: {}, value: this.lokiPushFailures },
      ]),
    ];
    return blocks.join("\n") + "\n";
  }
}
