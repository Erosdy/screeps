/**
 * Les rooms qu'on possède. Seul endroit qui sait ce qu'est une room possédée : celle dont le
 * controller est à nous. Lit `Game` à chaque appel, sans en garder de référence.
 * Pas d'interface : il n'est utilisé que par d'autres repositories, sans besoin de doublure.
 */
export class RoomRepository {
  /** Noms des rooms possédées. */
  findOwnedNames(): string[] {
    const rooms: Room[] = Object.values(Game.rooms);
    const owned: Room[] = rooms.filter((room) => room.controller?.my === true);
    return owned.map((room) => room.name);
  }
}
