import type { ConsoleLine } from "./console-line.ts";

/** Message du websocket Screeps, réduit à ce qui intéresse le collecteur. */
export type SocketMessage =
  | { readonly kind: "auth-ok" }
  | { readonly kind: "auth-failed" }
  | { readonly kind: "console"; readonly shard: string; readonly lines: readonly ConsoleLine[] }
  | { readonly kind: "ignored" };
