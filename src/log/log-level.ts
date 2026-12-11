/** Niveaux de log, du plus grave au plus bavard. */
export const LogLevel = { Error: "error", Warn: "warn", Info: "info", Debug: "debug" } as const;
export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

const severity: Readonly<Record<LogLevel, number>> = { error: 0, warn: 1, info: 2, debug: 3 };

/** Vrai si un message de niveau `level` doit sortir quand le seuil configuré est `threshold`. */
export const isLevelEnabled = (level: LogLevel, threshold: LogLevel): boolean =>
  severity[level] <= severity[threshold];

export const isLogLevel = (value: unknown): value is LogLevel =>
  typeof value === "string" && value in severity;
