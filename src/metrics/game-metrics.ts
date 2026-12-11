import type { RoomMetrics } from "./room-metrics";

/** Valeurs lues dans `Game` pour les métriques d'un tick. */
export interface GameMetrics {
  readonly bucket: number;
  /** CPU autorisé par tick : le total doit rester en dessous en moyenne. */
  readonly cpuLimit: number;
  readonly creeps: number;
  /** Rooms possédées, par nom. */
  readonly rooms: Readonly<Record<string, RoomMetrics>>;
}
