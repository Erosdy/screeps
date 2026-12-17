import type { TicketId } from "./ticket-id";
import type { TicketPriority } from "./ticket-priority";
import type { TicketType } from "./ticket-type";

interface TicketBase<T extends TicketType> {
  readonly id: TicketId;
  readonly type: T;
  readonly priority: TicketPriority;
  readonly roomName: string;
}

/** Apporter une charge d'énergie à un spawn ou une extension. */
export interface FillTicket extends TicketBase<typeof TicketType.Fill> {
  readonly targetId: Id<StructureSpawn | StructureExtension>;
}

/** Apporter une charge d'énergie à un chantier. */
export interface BuildTicket extends TicketBase<typeof TicketType.Build> {
  readonly targetId: Id<ConstructionSite>;
}

/** Upgrader le controller. */
export interface UpgradeTicket extends TicketBase<typeof TicketType.Upgrade> {
  readonly targetId: Id<StructureController>;
}

/** Spawner un creep dans la room. Pas de cible : n'importe quel spawn libre de la room convient. */
export type SpawnTicket = TicketBase<typeof TicketType.Spawn>;

/** Le travail d'un creep : un ticket = un creep (ADR 0006). */
export type CreepTicket = FillTicket | BuildTicket | UpgradeTicket;

/** Le travail d'un creep ou d'un spawn. */
export type Ticket = CreepTicket | SpawnTicket;
