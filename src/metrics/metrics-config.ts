/** Réglages de la publication des métriques. */
export const MetricsConfig = {
  /** Segment lu par le collecteur (#7). */
  segmentId: 90,
  /** Ticks gardés dans le segment : 30 ticks, environ 1 min 30 de jeu. */
  historySize: 30,
} as const;
