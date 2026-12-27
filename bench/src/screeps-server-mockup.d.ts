// La partie de screeps-server-mockup qu'on utilise. Le paquet n'est installé que dans l'image
// Docker (il compile du code natif) : sans ces types, `npm run check` ne le trouverait pas.
declare module "screeps-server-mockup" {
  import type { EventEmitter } from "node:events";

  export interface RoomObject {
    readonly type: string;
    readonly level?: number;
    readonly progress?: number;
    readonly energy?: number;
  }

  export interface Bot extends EventEmitter {
    readonly id: string;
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
    roomObjects(room: string): Promise<RoomObject[]>;
    load(): Promise<{
      env: { keys: { MEMORY: string }; set(key: string, value: string): Promise<unknown> };
    }>;
  }

  export class ScreepsServer {
    constructor(options: { path: string; logdir: string; port: number });
    readonly world: World;
    readonly constants: { readonly CONTROLLER_LEVELS: Readonly<Record<number, number>> };
    start(): Promise<unknown>;
    tick(): Promise<unknown>;
    stop(): unknown;
  }
}
