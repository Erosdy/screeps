import type { TicketType } from "../ticket/ticket-type";

/** Un spawn ou une extension à qui il manque de l'énergie. */
export interface FillNeed {
  readonly type: typeof TicketType.Fill;
  readonly targetId: Id<StructureSpawn | StructureExtension>;
  readonly roomName: string;
  /** Énergie manquante, toujours strictement positive. */
  readonly missing: number;
}

/** Un chantier pas encore fini. */
export interface BuildNeed {
  readonly type: typeof TicketType.Build;
  readonly targetId: Id<ConstructionSite>;
  readonly roomName: string;
  /** Énergie qu'il reste à investir (un point de progression coûte une énergie), toujours positive. */
  readonly missing: number;
}

/** Un controller à upgrader. */
export interface UpgradeNeed {
  readonly type: typeof TicketType.Upgrade;
  readonly targetId: Id<StructureController>;
  readonly roomName: string;
  /** Ticks avant de perdre un niveau si personne ne l'upgrade. */
  readonly ticksToDowngrade: number;
}

/** Une room à qui il manque des creeps pour atteindre sa population cible. */
export interface SpawnNeed {
  readonly type: typeof TicketType.Spawn;
  readonly roomName: string;
  /** Creeps manquants, toujours strictement positif. */
  readonly missing: number;
}

/**
 * Ce dont la colonie a besoin. Un need dit quoi, jamais qui ni combien de creeps : c'est le
 * `TicketPlanner` qui en décide (ADR 0006).
 */
export type Need = FillNeed | BuildNeed | UpgradeNeed | SpawnNeed;
