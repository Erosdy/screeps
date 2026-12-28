import type { BuildTicket, FillTicket, SpawnTicket, UpgradeTicket } from "../src/ticket/ticket";

// Un ticket valide par défaut, où le test ne précise que ce qui compte pour lui. Une valeur dont dépend
// le résultat s'écrit dans le test, jamais ici. Ids factices : casts sans risque dans un test.

/** Par défaut : le premier ticket d'une extension de W1N1. */
export const fillTicket = (overrides: Partial<FillTicket> = {}): FillTicket => ({
  id: "fill:ext:0",
  type: "fill",
  targetId: "ext" as Id<StructureExtension>,
  priority: 3,
  roomName: "W1N1",
  ...overrides,
});

/** Par défaut : le premier ticket d'un chantier de W1N1. */
export const buildTicket = (overrides: Partial<BuildTicket> = {}): BuildTicket => ({
  id: "build:site:0",
  type: "build",
  targetId: "site" as Id<ConstructionSite>,
  priority: 2,
  roomName: "W1N1",
  ...overrides,
});

/** Par défaut : le premier ticket du controller de W1N1. */
export const upgradeTicket = (overrides: Partial<UpgradeTicket> = {}): UpgradeTicket => ({
  id: "upgrade:ctrl:0",
  type: "upgrade",
  targetId: "ctrl" as Id<StructureController>,
  priority: 1,
  roomName: "W1N1",
  ...overrides,
});

/** Par défaut : le premier ticket spawn de W1N1. */
export const spawnTicket = (overrides: Partial<SpawnTicket> = {}): SpawnTicket => ({
  id: "spawn:W1N1:0",
  type: "spawn",
  priority: 4,
  roomName: "W1N1",
  ...overrides,
});
