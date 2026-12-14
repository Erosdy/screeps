/** Pourquoi un creep perd son ticket. */
export const ReleaseReason = {
  /** Le ticket n'existe plus : besoin satisfait ou réduit, ou cible disparue. */
  Gone: "gone",
  /** Le creep est vide : son trajet est terminé, il repart récolter sans ticket. */
  Done: "done",
} as const;
export type ReleaseReason = (typeof ReleaseReason)[keyof typeof ReleaseReason];
