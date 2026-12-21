import type { CreepLifespan } from "../creep/creep-lifespan";
import type { CreepRepository } from "../creep/creep.repository";
import type { OwnedStructure } from "../room/owned-structure";
import type { StructureRepository } from "../room/structure.repository";
import type { LostObject } from "./lost-object";
import type { ThreatRepository } from "./threat.repository";

/**
 * Retrouve nos pertes : le journal d'événements donne les ids détruits sans dire à qui ils
 * appartenaient, alors on les croise avec ce qu'on possédait au tick précédent. Cet inventaire
 * vit dans le heap ; après un global reset il est vide et on rate au pire les pertes d'un tick.
 */
export class LossService {
  private readonly threatRepository: ThreatRepository;
  private readonly creepRepository: CreepRepository;
  private readonly structureRepository: StructureRepository;
  /** Ce qu'on possédait au tick précédent, par room puis par id. */
  private readonly ownedByRoom = new Map<string, Map<string, LostObject>>();

  constructor(
    threatRepository: ThreatRepository,
    creepRepository: CreepRepository,
    structureRepository: StructureRepository,
  ) {
    this.threatRepository = threatRepository;
    this.creepRepository = creepRepository;
    this.structureRepository = structureRepository;
  }

  /** Nos creeps tués et structures détruites dans la room. À appeler une fois par tick et par room. */
  findLosses(roomName: string): LostObject[] {
    const ownedLastTick: Map<string, LostObject> =
      this.ownedByRoom.get(roomName) ?? new Map<string, LostObject>();
    const losses: LostObject[] = [];
    const destroyedIds: string[] = this.threatRepository.findDestroyedIds(roomName);
    for (const id of destroyedIds) {
      const owned: LostObject | undefined = ownedLastTick.get(id);
      if (owned !== undefined) {
        losses.push(owned);
      }
    }
    this.ownedByRoom.set(roomName, this.readOwned(roomName));
    return losses;
  }

  /** Ce qu'on possède dans la room, hors creeps qui vont mourir de vieillesse : leur fin n'est pas une perte. */
  private readOwned(roomName: string): Map<string, LostObject> {
    const owned = new Map<string, LostObject>();
    const structures: OwnedStructure[] = this.structureRepository.findOwned(roomName);
    for (const structure of structures) {
      owned.set(structure.id, { id: structure.id, type: structure.structureType, creepName: undefined });
    }
    const creeps: CreepLifespan[] = this.creepRepository.findLifespansInRoom(roomName);
    for (const creep of creeps) {
      if (creep.ticksToLive !== undefined && creep.ticksToLive <= 1) {
        continue;
      }
      owned.set(creep.id, { id: creep.id, type: "creep", creepName: creep.creepName });
    }
    return owned;
  }
}
