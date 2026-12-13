import type { TicketType } from "../ticket/ticket-type";

/** Un spawn ou une extension à qui il manque de l'énergie. */
export interface FillNeed {
  readonly type: typeof TicketType.Fill;
  readonly targetId: Id<StructureSpawn | StructureExtension>;
  readonly roomName: string;
  /** Énergie manquante, toujours strictement positive. */
  readonly missing: number;
}

/** Un controller à upgrader. */
export interface UpgradeNeed {
  readonly type: typeof TicketType.Upgrade;
  readonly targetId: Id<StructureController>;
  readonly roomName: string;
}

/**
 * Ce dont la colonie a besoin. Un need dit quoi, jamais qui ni combien de creeps : c'est le
 * `TicketPlanner` qui en décide (ADR 0006).
 */
export type Need = FillNeed | UpgradeNeed;
