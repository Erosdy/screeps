import type { RoomMetrics } from "./room-metrics";

/** État du jeu et de la colonie publié dans les métriques d'un tick. */
export interface GameMetrics {
  readonly bucket: number;
  /** CPU autorisé par tick : le total doit rester en dessous en moyenne. */
  readonly cpuLimit: number;
  readonly creeps: number;
  /** Rooms possédées, par nom. */
  readonly rooms: Readonly<Record<string, RoomMetrics>>;
}
