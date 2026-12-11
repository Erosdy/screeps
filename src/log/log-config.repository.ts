import type { LogConfig } from "./log-config";

/**
 * Configuration du logger : défauts en dur, surchargés à chaud par `Memory.log`
 * depuis la console du jeu, par exemple `Memory.log = { level: "debug" }`.
 */
export interface LogConfigRepository {
  get(): LogConfig;
}
