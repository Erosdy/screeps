import type { BuildNeed, FillNeed, SpawnNeed, UpgradeNeed } from "../src/need/need";

// Un need valide par défaut, où le test ne précise que ce qui compte pour lui. Une valeur dont dépend
// le résultat s'écrit dans le test, jamais ici. Ids factices : casts sans risque dans un test.

/** Par défaut : une extension vide de W1N1. */
export const fillNeed = (overrides: Partial<FillNeed> = {}): FillNeed => ({
  type: "fill",
  targetId: "ext" as Id<StructureExtension>,
  roomName: "W1N1",
  missing: 50,
  ...overrides,
});

/** Par défaut : un chantier de W1N1 à qui il manque 100 énergie. */
export const buildNeed = (overrides: Partial<BuildNeed> = {}): BuildNeed => ({
  type: "build",
  targetId: "site" as Id<ConstructionSite>,
  roomName: "W1N1",
  missing: 100,
  ...overrides,
});

/** Par défaut : le controller de W1N1, loin de perdre un niveau. */
export const upgradeNeed = (overrides: Partial<UpgradeNeed> = {}): UpgradeNeed => ({
  type: "upgrade",
  targetId: "ctrl" as Id<StructureController>,
  roomName: "W1N1",
  ticksToDowngrade: 20000,
  ...overrides,
});

/** Par défaut : il manque un creep à W1N1. */
export const spawnNeed = (overrides: Partial<SpawnNeed> = {}): SpawnNeed => ({
  type: "spawn",
  roomName: "W1N1",
  missing: 1,
  ...overrides,
});
