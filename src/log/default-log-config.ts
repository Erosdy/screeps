import type { LogConfig } from "./log-config";

/** Configuration des logs tant que `Memory.log` ne la remplace pas. */
export const defaultLogConfig: LogConfig = { level: "info", maxLinesPerTick: 20, sinks: ["console"] };
