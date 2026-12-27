import type { Position } from "../map/position";

/** Ce qu'il faut savoir d'une room pour y placer un bâtiment, vu pour le tick courant. */
export interface RoomLayout {
  /** Le spawn autour duquel on construit. */
  readonly spawnPos: Position;
  readonly isWall: (x: number, y: number) => boolean;
  /** Les sources et le contrôleur : des creeps travaillent autour, on n'y construit pas. */
  readonly workPositions: readonly Position[];
  /** Structures qu'un creep ne traverse pas : spawns, extensions… */
  readonly obstacles: readonly Position[];
  /** Structures sur lesquelles un creep marche : routes, conteneurs… */
  readonly walkableStructures: readonly Position[];
  /** Extensions déjà construites. */
  readonly extensions: number;
  /** Extensions permises par le niveau du contrôleur. */
  readonly maxExtensions: number;
}
