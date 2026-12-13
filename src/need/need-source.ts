import type { Need } from "./need";

/** Produit les needs d'un type, recalculés à chaque tick d'après l'état du monde. */
export interface NeedSource {
  collect(): Need[];
}
