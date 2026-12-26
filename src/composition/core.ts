import { CpuClockImpl } from "../kernel/cpu-clock.impl";
import { MemoryAdapter } from "../kernel/memory.adapter";
import { TickProfiler } from "../kernel/tick-profiler";
import { ConsoleLogSink } from "../log/console.log-sink";
import type { LogConfig } from "../log/log-config";
import { LogConfigRepositoryImpl } from "../log/log-config.repository.impl";
import { LogWriter } from "../log/log-writer";
import { LoggerImpl } from "../log/logger.impl";
import { ActionCounter } from "../metrics/action-counter";
import { TicketBoard } from "../ticket/ticket-board";

const defaultLogConfig: LogConfig = { level: "info", maxLinesPerTick: 20, sinks: ["console"] };

/**
 * Le socle partagé par toutes les couches : logs, profiler, mémoire, et l'état du tick gardé
 * dans le heap (tableau des tickets, compteur d'actions).
 */
export const createCore = () => {
  const logWriter = new LogWriter({ console: new ConsoleLogSink() }, defaultLogConfig);
  return {
    logConfigRepository: new LogConfigRepositoryImpl(defaultLogConfig),
    logWriter,
    logger: new LoggerImpl(logWriter),
    tickProfiler: new TickProfiler(new CpuClockImpl()),
    memoryAdapter: new MemoryAdapter(),
    // Résultats des actions du tick, vidés par les métriques en fin de tick.
    actionCounter: new ActionCounter(),
    ticketBoard: new TicketBoard(),
    now: (): number => Game.time,
  };
};
export type Core = ReturnType<typeof createCore>;
