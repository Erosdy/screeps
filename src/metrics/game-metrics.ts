import type { RoomMetrics } from "./room-metrics";

/** Valeurs lues dans `Game` pour les métriques d'un tick. */
export interface GameMetrics {
  readonly bucket: number;
  readonly creeps: number;
  /** Rooms possédées, par nom. */
  readonly rooms: Readonly<Record<string, RoomMetrics>>;
}
