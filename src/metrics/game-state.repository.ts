import type { GameState } from "./game-state";

/** Lit dans `Game` les valeurs suivies par les métriques. */
export interface GameStateRepository {
  read(): GameState;
}
