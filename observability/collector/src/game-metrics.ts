import type { IngestReport } from "./ingest-report.ts";
import type { PrometheusSample } from "./prometheus-sample.ts";
import { renderMetric } from "./prometheus-text.ts";
import type { SegmentRoom, SegmentTick } from "./segment-tick.ts";
import type { TickGap } from "./tick-gap.ts";

/** Bornes de l'histogramme du CPU par tick, en millisecondes CPU (la limite d'un petit compte est 20). */
const CPU_BUCKETS: readonly number[] = [1, 2, 5, 10, 15, 20, 30, 50, 100, 200, 500];

type RoomField = keyof SegmentRoom;

/** Jauges par room : nom de la métrique, champ lu dans le segment, aide. */
const ROOM_GAUGES: readonly (readonly [string, RoomField, string])[] = [
  ["screeps_room_rcl", "rcl", "Niveau du controller"],
  ["screeps_room_controller_progress", "progress", "Progression du controller vers le niveau suivant"],
  [
    "screeps_room_controller_progress_total",
    "progressTotal",
    "Progression nécessaire pour le niveau suivant",
  ],
  ["screeps_room_energy", "energy", "Énergie dans les spawns et extensions"],
  ["screeps_room_energy_capacity", "energyCapacity", "Capacité des spawns et extensions"],
  ["screeps_room_stored_energy", "storedEnergy", "Énergie en réserve : storage, terminal et containers"],
  ["screeps_room_stored_energy_capacity", "storedEnergyCapacity", "Capacité de ces réserves"],
  ["screeps_room_creeps_harvesting", "creepsHarvesting", "Creeps qui récoltent"],
  ["screeps_room_creeps_delivering", "creepsDelivering", "Creeps qui livrent leur ticket"],
  ["screeps_room_creeps_waiting", "creepsWaiting", "Creeps pleins sans ticket, en attente de travail"],
  [
    "screeps_room_creeps_target",
    "creepsTarget",
    "Population cible : places pour récolter autour des sources",
  ],
];

/**
 * Transforme les ticks du segment en métriques Prometheus.
 * Prometheus ne garde qu'une valeur par scrape, alors que le bot publie chaque tick : le CPU passe
 * donc par des compteurs et un histogramme, qui ne perdent aucun tick (moyenne = rate(sum) / rate(count)).
 * L'état du jeu (bucket, énergie) n'a de sens qu'au présent : ce sont des jauges, au dernier tick.
 */
export class GameMetrics {
  private readonly shard: string;
  private lastTick: number | undefined;
  private latest: SegmentTick | undefined;
  private readonly bucketCounts: number[] = CPU_BUCKETS.map(() => 0);
  private cpuSum = 0;
  private tickCount = 0;
  private readonly sectionCpu = new Map<string, number>();
  private missedTicks = 0;

  constructor(shard: string) {
    this.shard = shard;
  }

  /** Prend en compte les ticks pas encore vus. Le segment republie les mêmes ticks d'une lecture à l'autre. */
  ingest(ticks: readonly SegmentTick[]): IngestReport {
    const newest: SegmentTick | undefined = ticks[ticks.length - 1];
    if (newest === undefined) {
      return { freshTicks: 0, gaps: [] };
    }
    if (this.lastTick !== undefined && newest.t < this.lastTick) {
      // Le temps du serveur a reculé (serveur privé réinitialisé) : on repart de zéro.
      this.lastTick = undefined;
    }
    const gaps: TickGap[] = [];
    let freshTicks = 0;
    for (const tick of ticks) {
      if (this.lastTick !== undefined && tick.t <= this.lastTick) {
        continue;
      }
      if (this.lastTick !== undefined && tick.t > this.lastTick + 1) {
        gaps.push({ after: this.lastTick, before: tick.t });
        this.missedTicks += tick.t - this.lastTick - 1;
      }
      this.record(tick);
      this.lastTick = tick.t;
      freshTicks++;
    }
    this.latest = newest;
    return { freshTicks, gaps };
  }

  render(): string {
    const shard = { shard: this.shard };
    const blocks: string[] = [
      renderMetric(
        "screeps_collector_ticks_missed_total",
        "counter",
        "Ticks absents du segment entre deux lectures",
        [{ labels: shard, value: this.missedTicks }],
      ),
      renderMetric(
        "screeps_tick_cpu_ms",
        "histogram",
        "CPU utilisé par tick, en millisecondes CPU",
        this.histogramSamples(),
      ),
      renderMetric(
        "screeps_section_cpu_ms_total",
        "counter",
        "CPU cumulé par section du profiler, en millisecondes CPU",
        [...this.sectionCpu].map(([section, value]) => ({ labels: { ...shard, section }, value })),
      ),
    ];
    const latest: SegmentTick | undefined = this.latest;
    if (latest === undefined) {
      return blocks.join("\n") + "\n";
    }
    blocks.push(
      renderMetric("screeps_tick", "gauge", "Dernier tick lu dans le segment", [
        { labels: shard, value: latest.t },
      ]),
      renderMetric("screeps_cpu_limit", "gauge", "CPU autorisé par tick", [
        { labels: shard, value: latest.cpuLimit },
      ]),
      renderMetric("screeps_cpu_bucket", "gauge", "CPU en réserve dans le bucket", [
        { labels: shard, value: latest.bucket },
      ]),
      renderMetric("screeps_creeps", "gauge", "Nombre de creeps", [{ labels: shard, value: latest.creeps }]),
    );
    const rooms: [string, SegmentRoom][] = Object.entries(latest.rooms);
    for (const [name, field, help] of ROOM_GAUGES) {
      const samples: PrometheusSample[] = rooms.map(([room, metrics]) => ({
        labels: { ...shard, room },
        value: metrics[field],
      }));
      blocks.push(renderMetric(name, "gauge", help, samples));
    }
    return blocks.join("\n") + "\n";
  }

  private record(tick: SegmentTick): void {
    this.cpuSum += tick.cpu.total;
    this.tickCount++;
    CPU_BUCKETS.forEach((bound, index) => {
      if (tick.cpu.total <= bound) {
        this.bucketCounts[index] = (this.bucketCounts[index] ?? 0) + 1;
      }
    });
    const sections: [string, number][] = Object.entries(tick.cpu.sections);
    for (const [section, cpu] of sections) {
      this.sectionCpu.set(section, (this.sectionCpu.get(section) ?? 0) + cpu);
    }
  }

  private histogramSamples(): (PrometheusSample & { suffix: string })[] {
    const shard = { shard: this.shard };
    const samples: (PrometheusSample & { suffix: string })[] = CPU_BUCKETS.map((bound, index) => ({
      suffix: "_bucket",
      labels: { ...shard, le: String(bound) },
      value: this.bucketCounts[index] ?? 0,
    }));
    samples.push(
      { suffix: "_bucket", labels: { ...shard, le: "+Inf" }, value: this.tickCount },
      { suffix: "_sum", labels: shard, value: this.cpuSum },
      { suffix: "_count", labels: shard, value: this.tickCount },
    );
    return samples;
  }
}
