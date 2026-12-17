import type { ProfileSection } from "../kernel/profile-section";
import type { GameMetrics } from "./game-metrics";

/** Métriques d'un tick, telles qu'écrites dans le segment. CPU en millisecondes CPU. */
export interface TickMetrics extends GameMetrics {
  readonly t: number;
  readonly cpu: {
    readonly total: number;
    readonly sections: Readonly<Partial<Record<ProfileSection, number>>>;
  };
  /** Résultats des actions du tick : `<action>:<code>` → nombre (`move:-11` : `ERR_TIRED`). */
  readonly actions: Readonly<Record<string, number>>;
}
