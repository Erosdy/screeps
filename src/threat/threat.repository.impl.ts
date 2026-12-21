import { HostilePart } from "./hostile-part";
import type { LostObject } from "./lost-object";
import { noHostileParts } from "./no-hostile-parts";
import type { RoomThreat } from "./room-threat";
import type { ThreatRepository } from "./threat.repository";

/** Ce qu'on possédait au tick précédent, pour reconnaître nos objets dans le journal d'événements. */
interface OwnedObject {
  readonly type: string;
  readonly creepName: string | undefined;
  /** Un creep à 1 tick de vie qui disparaît meurt de vieillesse, pas sous les coups. */
  readonly dyingOfAge: boolean;
}

const HOSTILE_PARTS: readonly HostilePart[] = Object.values(HostilePart);

const isHostilePart = (part: BodyPartConstant): part is HostilePart =>
  HOSTILE_PARTS.some((hostilePart) => hostilePart === part);

/** Nos creeps et structures de la room, par id. */
const readOwned = (room: Room): Map<string, OwnedObject> => {
  const owned = new Map<string, OwnedObject>();
  const structures: AnyOwnedStructure[] = room.find(FIND_MY_STRUCTURES);
  for (const structure of structures) {
    owned.set(structure.id, { type: structure.structureType, creepName: undefined, dyingOfAge: false });
  }
  const creeps: Creep[] = room.find(FIND_MY_CREEPS);
  for (const creep of creeps) {
    owned.set(creep.id, {
      type: "creep",
      creepName: creep.name,
      dyingOfAge: creep.ticksToLive !== undefined && creep.ticksToLive <= 1,
    });
  }
  return owned;
};

/**
 * Lit `Game` à chaque appel. Le journal d'événements ne dit pas à qui appartenait un objet détruit :
 * on garde dans le heap, par room, les ids de nos creeps et structures du tick précédent. Après un
 * global reset, la liste est vide : on rate au pire les pertes d'un tick.
 */
export class ThreatRepositoryImpl implements ThreatRepository {
  private readonly ownedByRoom = new Map<string, Map<string, OwnedObject>>();

  findThreat(roomName: string): RoomThreat | undefined {
    const room: Room | undefined = Game.rooms[roomName];
    if (room === undefined) {
      return undefined;
    }
    const hostiles: Creep[] = room.find(FIND_HOSTILE_CREEPS);
    const owners = new Set<string>();
    const parts: Record<HostilePart, number> = noHostileParts();
    for (const hostile of hostiles) {
      owners.add(hostile.owner.username);
      for (const bodyPart of hostile.body) {
        if (isHostilePart(bodyPart.type)) {
          parts[bodyPart.type]++;
        }
      }
    }
    return { hostiles: hostiles.length, owners: [...owners], parts };
  }

  findLosses(roomName: string): LostObject[] {
    const room: Room | undefined = Game.rooms[roomName];
    if (room === undefined) {
      this.ownedByRoom.delete(roomName);
      return [];
    }
    const ownedLastTick: Map<string, OwnedObject> =
      this.ownedByRoom.get(roomName) ?? new Map<string, OwnedObject>();
    const losses: LostObject[] = [];
    const events: EventItem[] = room.getEventLog();
    for (const event of events) {
      if (event.event !== EVENT_OBJECT_DESTROYED) {
        continue;
      }
      const owned: OwnedObject | undefined = ownedLastTick.get(event.objectId);
      if (owned === undefined || owned.dyingOfAge) {
        continue;
      }
      losses.push({ id: event.objectId, type: owned.type, creepName: owned.creepName });
    }
    this.ownedByRoom.set(roomName, readOwned(room));
    return losses;
  }
}
