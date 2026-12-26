import type { CreepLifespan } from "../src/creep/creep-lifespan";
import type { CreepRepository } from "../src/creep/creep.repository";
import type { CreepState } from "../src/creep/creep-state";
import type { TicketId } from "../src/ticket/ticket-id";

/** Creeps en mémoire, pour tester les services sans `Game` ni `Memory`. */
export class FakeCreepRepository implements CreepRepository {
  /** Ticket tenu par chaque creep, mis à jour par `setTicket` et `clearTicket`. */
  readonly tickets: Map<string, string | undefined>;
  /** `working` de chaque creep, mis à jour par `setWorking`. */
  readonly working: Map<string, boolean>;
  /** Source réservée par chaque creep, mise à jour par `setSource`. */
  readonly sources: Map<string, string | undefined>;
  /** Creeps renvoyés par `findLifespansInRoom`, par room ; modifiables entre deux ticks. */
  readonly lifespans = new Map<string, CreepLifespan[]>();
  private readonly creeps: readonly CreepState[];
  private readonly dead: readonly string[];

  constructor(creeps: readonly CreepState[] = [], dead: readonly string[] = []) {
    this.creeps = creeps;
    this.dead = dead;
    this.tickets = new Map(creeps.map((creep) => [creep.creepName, creep.ticketId]));
    this.working = new Map(creeps.map((creep) => [creep.creepName, creep.working]));
    this.sources = new Map(creeps.map((creep) => [creep.creepName, creep.sourceId]));
  }

  purgeDead(): string[] {
    return [...this.dead];
  }

  count(): number {
    return this.creeps.length;
  }

  countByRoom(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const creep of this.creeps) {
      counts.set(creep.pos.roomName, (counts.get(creep.pos.roomName) ?? 0) + 1);
    }
    return counts;
  }

  findLifespansInRoom(roomName: string): CreepLifespan[] {
    return this.lifespans.get(roomName) ?? [];
  }

  findReady(): CreepState[] {
    return this.creeps.map((creep) => ({
      ...creep,
      ticketId: this.tickets.get(creep.creepName),
      working: this.working.get(creep.creepName) ?? false,
      sourceId: this.sources.get(creep.creepName),
    }));
  }

  setTicket(creepName: string, ticketId: TicketId): void {
    this.tickets.set(creepName, ticketId);
  }

  clearTicket(creepName: string): void {
    this.tickets.set(creepName, undefined);
  }

  setWorking(creepName: string, working: boolean): void {
    this.working.set(creepName, working);
  }

  setSource(creepName: string, sourceId: string | undefined): void {
    this.sources.set(creepName, sourceId);
  }
}
