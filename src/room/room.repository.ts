/**
 * Les rooms qu'on possède. Seul endroit qui sait ce qu'est une room possédée : celle dont le
 * controller est à nous.
 */
export interface RoomRepository {
  /** Noms des rooms possédées. */
  findOwnedNames(): string[];
}
