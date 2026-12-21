import type { TicketId } from "../ticket/ticket-id";
import type { CreepLifespan } from "./creep-lifespan";
import type { CreepRepository } from "./creep.repository";
import type { CreepState } from "./creep-state";

/**
 * Lit et écrit `Memory` et `Game` à chaque appel, sans jamais en garder de référence :
 * ils sont recréés à chaque tick.
 */
export class CreepRepositoryImpl implements CreepRepository {
  purgeDead(): string[] {
    // `Memory.creeps` n'existe pas tant qu'aucun creep n'a été spawné, malgré ce que disent les types :
    // on élargit le type pour forcer la vérification (cast sûr, il ne fait qu'ajouter `undefined`).
    const memory = Memory.creeps as Record<string, CreepMemory> | undefined;
    if (memory === undefined) {
      return [];
    }
    const dead = Object.keys(memory).filter((name) => !(name in Game.creeps));
    for (const name of dead) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- Memory.creeps est un dictionnaire par nom.
      delete memory[name];
    }
    return dead;
  }

  count(): number {
    return Object.keys(Game.creeps).length;
  }

  countByRoom(): Map<string, number> {
    const counts = new Map<string, number>();
    const creeps: Creep[] = Object.values(Game.creeps);
    for (const creep of creeps) {
      counts.set(creep.room.name, (counts.get(creep.room.name) ?? 0) + 1);
    }
    return counts;
  }

  findLifespansInRoom(roomName: string): CreepLifespan[] {
    const creeps: Creep[] = Object.values(Game.creeps);
    const inRoom: Creep[] = creeps.filter((creep) => creep.room.name === roomName);
    return inRoom.map((creep) => ({ id: creep.id, creepName: creep.name, ticksToLive: creep.ticksToLive }));
  }

  findReady(): CreepState[] {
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

  setTicket(creepName: string, ticketId: TicketId): void {
    const creep: Creep | undefined = Game.creeps[creepName];
    if (creep !== undefined) {
      creep.memory.ticketId = ticketId;
    }
  }

  clearTicket(creepName: string): void {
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
