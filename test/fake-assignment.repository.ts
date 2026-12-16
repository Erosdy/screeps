import type { AssignmentRepository } from "../src/assignment/assignment.repository";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { TicketId } from "../src/ticket/ticket-id";

/** Assignations en mémoire, pour tester l'`AssignerService` sans `Game` ni `Memory`. */
export class FakeAssignmentRepository implements AssignmentRepository {
  /** Ticket tenu par chaque creep, mis à jour par `assign` et `release`. */
  readonly tickets: Map<string, string | undefined>;
  /** `working` de chaque creep, mis à jour par `setWorking`. */
  readonly working: Map<string, boolean>;
  /** Source réservée par chaque creep, mise à jour par `setSource`. */
  readonly sources: Map<string, string | undefined>;
  private readonly creeps: readonly CreepAssignment[];
  private readonly targets: Map<string, Position>;

  constructor(creeps: readonly CreepAssignment[], targets: Readonly<Record<string, Position>>) {
    this.creeps = creeps;
    this.tickets = new Map(creeps.map((creep) => [creep.creepName, creep.ticketId]));
    this.working = new Map(creeps.map((creep) => [creep.creepName, creep.working]));
    this.sources = new Map(creeps.map((creep) => [creep.creepName, creep.sourceId]));
    this.targets = new Map(Object.entries(targets));
  }

  findCreeps(): CreepAssignment[] {
    return this.creeps.map((creep) => ({
      ...creep,
      ticketId: this.tickets.get(creep.creepName),
      working: this.working.get(creep.creepName) ?? false,
      sourceId: this.sources.get(creep.creepName),
    }));
  }

  findTargetPosition(targetId: string): Position | undefined {
    return this.targets.get(targetId);
  }

  assign(creepName: string, ticketId: TicketId): void {
    this.tickets.set(creepName, ticketId);
  }

  release(creepName: string): void {
    this.tickets.set(creepName, undefined);
  }

  setWorking(creepName: string, working: boolean): void {
    this.working.set(creepName, working);
  }

  setSource(creepName: string, sourceId: string | undefined): void {
    this.sources.set(creepName, sourceId);
  }
}
