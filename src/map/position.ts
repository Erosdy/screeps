/** Une position sur la map, réduite à ses coordonnées : valable au-delà du tick courant. */
export interface Position {
  readonly x: number;
  readonly y: number;
  readonly roomName: string;
}
