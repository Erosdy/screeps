import { createServer } from "node:http";
import type { CollectorConfig } from "./collector-config.ts";
import { readCollectorConfig } from "./collector-config.ts";
import { CollectorHealth } from "./collector-health.ts";
import type { ConsoleLine } from "./console-line.ts";
import { ConsoleStream } from "./console-stream.ts";
import { GameMetrics } from "./game-metrics.ts";
import type { IngestReport } from "./ingest-report.ts";
import { errorMessage, log } from "./log.ts";
import { LokiClient } from "./loki.client.ts";
import { parseSegment } from "./parse-segment.ts";
import { ScreepsApiClient } from "./screeps-api.client.ts";
import type { SegmentTick } from "./segment-tick.ts";
import { toLokiStreams } from "./to-loki-streams.ts";

// Composition root du collecteur : lit le segment de métriques pour Prometheus et relaie la console vers Loki.

let config: CollectorConfig;
try {
  config = readCollectorConfig(process.env);
} catch (error: unknown) {
  log("error", "config.invalid", { err: errorMessage(error) });
  process.exit(1);
}

const api = new ScreepsApiClient(config.serverUrl, config.token);
const gameMetrics = new GameMetrics(config.shard);
const health = new CollectorHealth();
const loki = new LokiClient(config.lokiUrl);

const readSegment = async (): Promise<void> => {
  try {
    const ticks: SegmentTick[] = parseSegment(await api.fetchSegment(config.segment, config.shard));
    const report: IngestReport = gameMetrics.ingest(ticks);
    health.segmentRead(Date.now());
    for (const gap of report.gaps) {
      log("warn", "ticks.missed", {
        after: gap.after,
        before: gap.before,
        missed: gap.before - gap.after - 1,
      });
    }
  } catch (error: unknown) {
    health.segmentReadFailed();
    log("error", "segment.failed", {
      segment: config.segment,
      shard: config.shard,
      err: errorMessage(error),
    });
  }
};

const pollSegment = (): void => {
  void readSegment().finally(() => {
    setTimeout(pollSegment, config.pollIntervalSeconds * 1000);
  });
};

const forwardConsole = (shard: string, lines: readonly ConsoleLine[]): void => {
  for (const line of lines) {
    health.consoleLinesReceived(line.source, 1);
  }
  loki.push(toLokiStreams(shard, lines, Date.now())).catch((error: unknown) => {
    health.lokiPushFailed();
    log("error", "loki.push.failed", { lines: lines.length, err: errorMessage(error) });
  });
};

const server = createServer((request, response) => {
  if (request.url !== "/metrics") {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": "text/plain; version=0.0.4" });
  response.end(gameMetrics.render() + health.render());
});

// Node en PID 1 dans le conteneur ignore les signaux sans handler : sans ça, `docker compose down` attend 10 s.
const stop = (): void => {
  process.exit(0);
};
process.on("SIGTERM", stop);
process.on("SIGINT", stop);

server.listen(config.port, () => {
  log("info", "collector.started", {
    server: config.serverUrl,
    shard: config.shard,
    segment: config.segment,
    pollIntervalSeconds: config.pollIntervalSeconds,
    port: config.port,
  });
});
pollSegment();
new ConsoleStream(
  config.serverUrl,
  config.token,
  () => api.fetchUserId(),
  forwardConsole,
  (connected) => {
    health.consoleConnectionChanged(connected);
  },
).start();
