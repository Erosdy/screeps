// La partie de screeps-server-mockup qu'on utilise. Le paquet n'est installé que dans l'image
// Docker (il compile du code natif) : sans ces types, `npm run check` ne le trouverait pas.
declare module "screeps-server-mockup" {
  import type { EventEmitter } from "node:events";

  export interface RoomObject {
    readonly _id: string;
    readonly type: string;
    readonly x: number;
    readonly y: number;
    readonly level?: number;
    readonly store?: { readonly energy?: number };
    readonly fatigue?: number;
    readonly spawning?: boolean;
  }

  export interface Bot extends EventEmitter {
    readonly id: string;
    /** Joue une commande dans la console du bot au prochain tick. */
    console(command: string): Promise<unknown>;
  }

  export interface World {
    reset(): Promise<void>;
    stubWorld(): Promise<void>;
    addBot(options: {
      username: string;
      room: string;
      x: number;
      y: number;
      modules: Record<string, string>;
    }): Promise<Bot>;
    setTerrain(room: string, terrain: TerrainMatrix): Promise<void>;
    addRoomObject(
      room: string,
      type: string,
      x: number,
      y: number,
      attributes: Record<string, unknown>,
    ): Promise<unknown>;
    roomObjects(room: string): Promise<RoomObject[]>;
    load(): Promise<{
      db: { "rooms.objects": { removeWhere(query: { room: string }): Promise<unknown> } };
      env: { keys: { MEMORY: string }; set(key: string, value: string): Promise<unknown> };
    }>;
  }

  export interface TerrainMatrix {
    set(x: number, y: number, value: "plain" | "wall" | "swamp"): this;
  }
  export const TerrainMatrix: new () => TerrainMatrix;

  export class ScreepsServer {
    constructor(options: { path: string; logdir: string; port: number });
    readonly world: World;
    start(): Promise<unknown>;
    tick(): Promise<unknown>;
    stop(): unknown;
  }
}
