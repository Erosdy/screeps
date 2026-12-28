import type { RoomState } from "./room-state";
import type { SourceEnergy } from "./source-energy";

/** Valeurs lues telles quelles dans `Game` pour les métriques d'un tick. */
export interface GameState {
  readonly bucket: number;
  /** CPU autorisé par tick : le total doit rester en dessous en moyenne. */
  readonly cpuLimit: number;
  readonly creeps: number;
  /** Rooms possédées, par nom. */
  readonly rooms: Readonly<Record<string, RoomState>>;
  /** Sources des rooms possédées, par id. */
  readonly sources: Readonly<Record<string, SourceEnergy>>;
}
