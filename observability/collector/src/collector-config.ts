/** Configuration du collecteur, lue dans les variables d'environnement (fichier `.env` de docker compose). */
export interface CollectorConfig {
  /** Token de l'API Screeps (compte > Auth tokens). */
  readonly token: string;
  /** Serveur Screeps, sans slash final : `https://screeps.com` ou `http://localhost:21025`. */
  readonly serverUrl: string;
  readonly shard: string;
  readonly segment: number;
  readonly pollIntervalSeconds: number;
  /** Loki, sans slash final. */
  readonly lokiUrl: string;
  /** Port HTTP de `/metrics`, lu par Prometheus. */
  readonly port: number;
}

const DEFAULT_SERVER_URL = "https://screeps.com";
const DEFAULT_SEGMENT = 90;
/** Le serveur officiel autorise 360 lectures de segment par heure : 20 s en consomme la moitié. */
const DEFAULT_POLL_INTERVAL_SECONDS = 20;
const DEFAULT_LOKI_URL = "http://loki:3100";
const DEFAULT_PORT = 9100;

const required = (env: NodeJS.ProcessEnv, name: string): string => {
  const value: string | undefined = env[name];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Variable ${name} manquante : voir observability/.env.example`);
  }
  return value.trim();
};

const optionalString = (env: NodeJS.ProcessEnv, name: string, fallback: string): string => {
  const value: string | undefined = env[name];
  if (value === undefined || value.trim() === "") {
    return fallback;
  }
  return value.trim();
};

const optionalNumber = (env: NodeJS.ProcessEnv, name: string, fallback: number): number => {
  const value: string | undefined = env[name];
  if (value === undefined || value.trim() === "") {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Variable ${name} invalide : entier positif attendu, reçu "${value}"`);
  }
  return parsed;
};

const withoutTrailingSlash = (url: string): string => url.replace(/\/+$/, "");

/** Lit la configuration, ou lève une erreur qui dit quelle variable corriger. */
export const readCollectorConfig = (env: NodeJS.ProcessEnv): CollectorConfig => ({
  token: required(env, "SCREEPS_TOKEN"),
  serverUrl: withoutTrailingSlash(optionalString(env, "SCREEPS_URL", DEFAULT_SERVER_URL)),
  shard: required(env, "SCREEPS_SHARD"),
  segment: optionalNumber(env, "SCREEPS_SEGMENT", DEFAULT_SEGMENT),
  pollIntervalSeconds: optionalNumber(env, "POLL_INTERVAL_SECONDS", DEFAULT_POLL_INTERVAL_SECONDS),
  lokiUrl: withoutTrailingSlash(optionalString(env, "LOKI_URL", DEFAULT_LOKI_URL)),
  port: optionalNumber(env, "PORT", DEFAULT_PORT),
});
