import type { OwnedStructure } from "./owned-structure";

/** Accès à nos structures. */
export interface StructureRepository {
  /** Nos structures dans la room ; vide si on n'y a pas de vision. */
  findOwned(roomName: string): OwnedStructure[];
}
