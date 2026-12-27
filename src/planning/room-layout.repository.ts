import type { RoomLayout } from "./room-layout";

/** Accès au plan des rooms. */
export interface RoomLayoutRepository {
  /** `undefined` si la room n'est pas visible ou n'a pas de spawn : il n'y a rien autour de quoi construire. */
  find(roomName: string): RoomLayout | undefined;
}
