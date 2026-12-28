import { describe, expect, it } from "vitest";
import { GameMetrics } from "../src/game-metrics.ts";
import { segmentTick } from "./segment-ticks.ts";

/** Valeur d'une ligne de l'exposition Prometheus, `undefined` si la série est absente. */
const valueOf = (text: string, series: string): number | undefined => {
  const lines: string[] = text.split("\n");
  for (const line of lines) {
    if (line.startsWith(`${series} `)) {
      return Number(line.slice(series.length + 1));
    }
  }
  return undefined;
};

describe("GameMetrics", () => {
  it("ne compte qu'une fois les ticks republiés d'une lecture à l'autre", () => {
    const metrics = new GameMetrics("shard3");
    expect(metrics.ingest([segmentTick(10, 4), segmentTick(11, 6)]).freshTicks).toBe(2);
    expect(metrics.ingest([segmentTick(10, 4), segmentTick(11, 6), segmentTick(12, 2)]).freshTicks).toBe(1);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_tick_cpu_ms_count{shard="shard3"}')).toBe(3);
    expect(valueOf(text, 'screeps_tick_cpu_ms_sum{shard="shard3"}')).toBe(12);
    expect(valueOf(text, 'screeps_tick_cpu_ms_bucket{shard="shard3",le="5"}')).toBe(2);
    expect(valueOf(text, 'screeps_tick_cpu_ms_bucket{shard="shard3",le="+Inf"}')).toBe(3);
    expect(valueOf(text, 'screeps_tick{shard="shard3"}')).toBe(12);
  });

  it("cumule le CPU par section", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10, 5, { "plan-tickets": 1.5 }), segmentTick(11, 5, { "plan-tickets": 2 })]);
    expect(
      valueOf(metrics.render(), 'screeps_section_cpu_ms_total{shard="shard3",section="plan-tickets"}'),
    ).toBe(3.5);
  });

  it("signale les ticks absents entre deux lectures", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10)]);
    const report = metrics.ingest([segmentTick(14), segmentTick(15)]);

    expect(report.gaps).toEqual([{ after: 10, before: 14 }]);
    expect(valueOf(metrics.render(), 'screeps_collector_ticks_missed_total{shard="shard3"}')).toBe(3);
  });

  it("repart de zéro quand le temps du serveur recule", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(1000)]);
    const report = metrics.ingest([segmentTick(5), segmentTick(6)]);

    expect(report).toEqual({ freshTicks: 2, gaps: [] });
  });

  it("publie l'état des rooms au dernier tick", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10)]);
    const text = metrics.render();

    expect(valueOf(text, 'screeps_room_energy_capacity{shard="shard3",room="W1N1"}')).toBe(550);
    expect(valueOf(text, 'screeps_cpu_bucket{shard="shard3"}')).toBe(9500);
  });

  it("n'expose pas d'état du jeu avant la première lecture", () => {
    const text = new GameMetrics("shard3").render();
    expect(valueOf(text, 'screeps_tick{shard="shard3"}')).toBeUndefined();
    expect(valueOf(text, 'screeps_tick_cpu_ms_count{shard="shard3"}')).toBe(0);
  });

  it("cumule les résultats d'actions par action et code, avec le nom du code", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10), segmentTick(11)]);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_actions_total{shard="shard3",action="move",code="ERR_TIRED"}')).toBe(2);
    expect(valueOf(text, 'screeps_actions_total{shard="shard3",action="move",code="OK"}')).toBe(4);
  });

  it("publie l'état de chaque source au dernier tick", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10)]);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_source_energy{shard="shard3",room="W1N1",source="src1"}')).toBe(1200);
    expect(valueOf(text, 'screeps_source_reserved{shard="shard3",room="W1N1",source="src1"}')).toBe(2);
  });

  it("publie les tickets par room et par type au dernier tick", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10)]);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_tickets{shard="shard3",room="W1N1",type="build"}')).toBe(3);
    expect(valueOf(text, 'screeps_tickets_assigned{shard="shard3",room="W1N1",type="build"}')).toBe(1);
  });

  it("publie les ticks avant la perte d'un niveau et le seuil", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(1)]);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_room_controller_ticks_to_downgrade{shard="shard3",room="W1N1"}')).toBe(
      7500,
    );
    expect(valueOf(text, 'screeps_room_controller_downgrade_threshold{shard="shard3",room="W1N1"}')).toBe(
      6000,
    );
  });

  it("publie les spawns et les hostiles de chaque room au dernier tick", () => {
    const metrics = new GameMetrics("shard3");
    metrics.ingest([segmentTick(10)]);

    const text = metrics.render();
    expect(valueOf(text, 'screeps_room_spawns{shard="shard3",room="W1N1"}')).toBe(1);
    expect(valueOf(text, 'screeps_room_hostiles{shard="shard3",room="W1N1"}')).toBe(2);
    expect(valueOf(text, 'screeps_room_hostile_parts{shard="shard3",room="W1N1",part="attack"}')).toBe(3);
  });
});
