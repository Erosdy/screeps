import type { HostilePart } from "./hostile-part";

/** Compteur de parts hostiles à zéro, à remplir ou pour une room calme. */
export const noHostileParts = (): Record<HostilePart, number> => ({
  attack: 0,
  ranged_attack: 0,
  heal: 0,
  work: 0,
  claim: 0,
});
