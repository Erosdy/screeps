import { createCore } from "./composition/core";
import { createPhases } from "./composition/phases";
import { createRepositories } from "./composition/repositories";
import { createServices } from "./composition/services";
import { createTrees } from "./composition/trees";
import { Kernel } from "./kernel/kernel";
import { ProfileSection } from "./kernel/profile-section";
import type { TickProfile } from "./kernel/tick-profile";
import { LogEvent } from "./log/log-event";

// Composition root : le câblage se fait une seule fois par global (au chargement du module,
// donc après chaque global reset), couche par couche dans `src/composition/`.
// Rien ici ne lit `Memory` : son parse doit rester mesurable dans la boucle.
const core = createCore();
const repositories = createRepositories();
const services = createServices(core, repositories);
const trees = createTrees(core, repositories, services);
const kernel = new Kernel(createPhases(core, repositories, services, trees), core.tickProfiler, core.logger);

const { logger, logWriter, tickProfiler } = core;
let firstTick = true;

// Hors du Kernel car il faut le profil complet du tick ; une erreur ici ne doit pas tuer la boucle.
const recordMetrics = (): void => {
  const profile: TickProfile | undefined = tickProfiler.lastTick();
  if (profile === undefined) {
    return;
  }
  try {
    services.metricsService.record(Game.time, profile);
  } catch (error: unknown) {
    logger.error(LogEvent.MetricsFailed, {
      err: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }
};

export const loop = (): void => {
  tickProfiler.beginTick();
  tickProfiler.measure(ProfileSection.MemoryParse, () => {
    core.memoryAdapter.parse();
  });
  logWriter.beginTick(Game.time, core.logConfigRepository.get());
  if (firstTick) {
    firstTick = false;
    logger.info(LogEvent.GlobalReset, { build: __BUILD__ });
  }
  kernel.tick();
  tickProfiler.endTick();
  recordMetrics();
  logWriter.endTick();
};
