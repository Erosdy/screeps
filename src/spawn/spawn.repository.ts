import type { SpawnState } from "./spawn-state";

/** Accès aux spawns de nos rooms. */
export interface SpawnRepository {
  /** Les spawns qui ne sont pas en train de fabriquer un creep. */
  findFree(): SpawnState[];

  /** Nombre de nos spawns, occupés ou non. */
  count(): number;
}
