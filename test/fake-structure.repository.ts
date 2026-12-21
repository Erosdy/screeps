import type { OwnedStructure } from "../src/room/owned-structure";
import type { StructureRepository } from "../src/room/structure.repository";

/** Nos structures par room, modifiables entre deux ticks. */
export class FakeStructureRepository implements StructureRepository {
  readonly structures = new Map<string, OwnedStructure[]>();

  findOwned(roomName: string): OwnedStructure[] {
    return this.structures.get(roomName) ?? [];
  }
}
