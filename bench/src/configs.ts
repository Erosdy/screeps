/** Une config à essayer : même forme que `Memory.config` (voir `src/types/memory.d.ts`). */
export interface TrialConfig {
  readonly name: string;
  /** Réglages surchargés ; le reste garde les valeurs par défaut du bot. */
  readonly overrides: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

/** Les configs à comparer : c'est ici qu'on ajoute les siennes. Une partie tourne par config, toutes en parallèle. */
export const configs: readonly TrialConfig[] = [
  { name: "défaut", overrides: {} },
  { name: "creepsPerSlot 1.5", overrides: { spawn: { creepsPerSlot: 1.5 } } },
  { name: "creepsPerSlot 2", overrides: { spawn: { creepsPerSlot: 2 } } },
  { name: "creepsPerSlot 3", overrides: { spawn: { creepsPerSlot: 3 } } },
];
