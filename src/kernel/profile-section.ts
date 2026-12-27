/**
 * Catalogue des sections mesurées par le profiler : les phases et ce qui tourne autour.
 * Ces noms deviendront les clés des métriques CPU, donc ils doivent rester stables.
 */
export const ProfileSection = {
  /** Parse de `Memory`, déclenché en début de boucle. */
  MemoryParse: "memory.parse",
  WatchConfig: "watch-config",
  PurgeDeadCreeps: "purge-dead-creeps",
  WatchThreats: "watch-threats",
  PlanBuildings: "plan-buildings",
  PlanTickets: "plan-tickets",
  AssignTickets: "assign-tickets",
  RunSpawns: "run-spawns",
  RunCreeps: "run-creeps",
} as const;
export type ProfileSection = (typeof ProfileSection)[keyof typeof ProfileSection];
