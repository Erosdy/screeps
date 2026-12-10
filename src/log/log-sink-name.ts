/** Sorties de logs disponibles. La sortie `segment` viendra avec la stack Grafana/Loki (#7). */
export const LogSinkName = { Console: "console" } as const;
export type LogSinkName = (typeof LogSinkName)[keyof typeof LogSinkName];

const names: readonly string[] = Object.values(LogSinkName);

export const isLogSinkName = (value: unknown): value is LogSinkName =>
  typeof value === "string" && names.includes(value);
