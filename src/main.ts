import { CreepRepositoryImpl } from "./creep/creep.repository.impl";
import { PurgeDeadCreepsPhase } from "./creep/purge-dead-creeps.phase";
import { CpuClockImpl } from "./kernel/cpu-clock.impl";
import { Kernel } from "./kernel/kernel";
import { MemoryAdapter } from "./kernel/memory.adapter";
import { ProfileSection } from "./kernel/profile-section";
import { TickProfiler } from "./kernel/tick-profiler";
import { ConsoleLogSink } from "./log/console.log-sink";
import type { LogConfig } from "./log/log-config";
import { LogEvent } from "./log/log-event";
import { LogConfigRepositoryImpl } from "./log/log-config.repository.impl";
import { LogWriter } from "./log/log-writer";
import { LoggerImpl } from "./log/logger.impl";

// Composition root : tout le câblage se fait ici, une seule fois par global
// (au chargement du module, donc après chaque global reset).
// Rien ici ne lit `Memory` : son parse doit rester mesurable dans la boucle.
const defaultLogConfig: LogConfig = { level: "info", maxLinesPerTick: 20, sinks: ["console"] };
const logConfigRepository = new LogConfigRepositoryImpl(defaultLogConfig);
const logWriter = new LogWriter({ console: new ConsoleLogSink() }, defaultLogConfig);
const logger = new LoggerImpl(logWriter);

const profiler = new TickProfiler(new CpuClockImpl());
const memory = new MemoryAdapter();

const creepRepository = new CreepRepositoryImpl();

const kernel = new Kernel([new PurgeDeadCreepsPhase(creepRepository, logger)], profiler, logger);

let firstTick = true;

export const loop = (): void => {
  profiler.beginTick();
  profiler.measure(ProfileSection.MemoryParse, () => {
    memory.parse();
  });
  logWriter.beginTick(Game.time, logConfigRepository.get());
  if (firstTick) {
    firstTick = false;
    logger.info(LogEvent.GlobalReset, { build: __BUILD__ });
  }
  kernel.tick();
  profiler.endTick();
  logWriter.endTick();
};
