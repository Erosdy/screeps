import type { HostilePart } from "./hostile-part";

/** Creeps hostiles présents dans une de nos rooms à ce tick. */
export interface RoomThreat {
  readonly roomName: string;
  /** Nombre de creeps hostiles ; 0 quand la room est calme. */
  readonly hostiles: number;
  /** Propriétaires des hostiles, sans doublon (`Invader` pour les PNJ). */
  readonly owners: readonly string[];
  /** Parts de tous les hostiles, par type. */
  readonly parts: Readonly<Record<HostilePart, number>>;
}
