import type { Ticket } from "../ticket/ticket";
import type { TicketId } from "../ticket/ticket-id";
import type { AssignmentRepository } from "./assignment.repository";
import type { CreepAssignment } from "./creep-assignment";
import type { Position } from "./position";

/** Lit et écrit `Game` et `Memory` à chaque appel, sans en garder de référence. */
export class AssignmentRepositoryImpl implements AssignmentRepository {
  findCreeps(): CreepAssignment[] {
    const creeps: Creep[] = Object.values(Game.creeps);
    const ready: Creep[] = creeps.filter((creep) => !creep.spawning);
    return ready.map((creep) => ({
      creepName: creep.name,
      ticketId: creep.memory.ticketId,
      pos: { x: creep.pos.x, y: creep.pos.y, roomName: creep.pos.roomName },
      energy: creep.store.getUsedCapacity(RESOURCE_ENERGY),
      energyCapacity: creep.store.getCapacity(RESOURCE_ENERGY),
      working: creep.memory.working === true,
      sourceId: creep.memory.sourceId,
    }));
  }

  findTargetPosition(targetId: Ticket["targetId"]): Position | undefined {
    const target: Structure | null = Game.getObjectById(targetId);
    if (target === null) {
      return undefined;
    }
    return { x: target.pos.x, y: target.pos.y, roomName: target.pos.roomName };
  }

  assign(creepName: string, ticketId: TicketId): void {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep !== undefined) {
      creep.memory.ticketId = ticketId;
    }
  }

  release(creepName: string): void {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep !== undefined) {
      delete creep.memory.ticketId;
    }
  }

  setWorking(creepName: string, working: boolean): void {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep !== undefined) {
      creep.memory.working = working;
    }
  }

  setSource(creepName: string, sourceId: Id<Source> | undefined): void {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep === undefined) {
      return;
    }
    if (sourceId === undefined) {
      delete creep.memory.sourceId;
      return;
    }
    creep.memory.sourceId = sourceId;
  }
}
