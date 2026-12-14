/** Pourquoi un creep perd son ticket. */
export const ReleaseReason = {
  /** Le ticket n'existe plus : besoin satisfait ou réduit, ou cible disparue. */
  Gone: "gone",
  /** Trajet terminé : le creep a consommé toute son énergie. */
  Done: "done",
} as const;
export type ReleaseReason = (typeof ReleaseReason)[keyof typeof ReleaseReason];
