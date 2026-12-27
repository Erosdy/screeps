/** Un départ : une room du mockup et une case de plaine pour le spawn. */
export interface TrialRoom {
  readonly name: string;
  readonly spawn: { readonly x: number; readonly y: number };
}

/**
 * Les rooms jouées par chaque config, avec le nombre de places pour récolter. Elles sont
 * volontairement différentes : un réglage peut gagner dans l'une et perdre dans les autres.
 */
export const rooms: readonly TrialRoom[] = [
  { name: "W0N1", spawn: { x: 22, y: 28 } }, // 3 places, longs trajets
  { name: "W2N0", spawn: { x: 16, y: 20 } }, // 4 places
  { name: "W2N1", spawn: { x: 15, y: 35 } }, // 5 places
  { name: "W0N2", spawn: { x: 24, y: 6 } }, // 7 places
];
