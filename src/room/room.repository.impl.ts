import type { RoomRepository } from "./room.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class RoomRepositoryImpl implements RoomRepository {
  findOwnedNames(): string[] {
    const rooms: Room[] = Object.values(Game.rooms);
    const owned: Room[] = rooms.filter((room) => room.controller?.my === true);
    return owned.map((room) => room.name);
  }
}
