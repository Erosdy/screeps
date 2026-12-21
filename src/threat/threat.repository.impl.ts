import { HostilePart } from "./hostile-part";
import { noHostileParts } from "./no-hostile-parts";
import type { RoomThreat } from "./room-threat";
import type { ThreatRepository } from "./threat.repository";

const HOSTILE_PARTS: readonly HostilePart[] = Object.values(HostilePart);

const isHostilePart = (part: BodyPartConstant): part is HostilePart =>
  HOSTILE_PARTS.some((hostilePart) => hostilePart === part);

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class ThreatRepositoryImpl implements ThreatRepository {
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

  findDestroyedIds(roomName: string): string[] {
    const room: Room | undefined = Game.rooms[roomName];
    if (room === undefined) {
      return [];
    }
    const destroyedIds: string[] = [];
    const events: EventItem[] = room.getEventLog();
    for (const event of events) {
      if (event.event === EVENT_OBJECT_DESTROYED) {
        destroyedIds.push(event.objectId);
      }
    }
    return destroyedIds;
  }
}
