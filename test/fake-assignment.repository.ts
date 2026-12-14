import type { AssignmentRepository } from "../src/assignment/assignment.repository";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { TicketId } from "../src/ticket/ticket-id";

/** Assignations en mémoire, pour tester l'`AssignerService` sans `Game` ni `Memory`. */
export class FakeAssignmentRepository implements AssignmentRepository {
  /** Ticket tenu par chaque creep, mis à jour par `assign` et `release`. */
  readonly tickets: Map<string, string | undefined>;
  private readonly creeps: readonly CreepAssignment[];
  private readonly targets: Map<string, Position>;

  constructor(creeps: readonly CreepAssignment[], targets: Readonly<Record<string, Position>>) {
    this.creeps = creeps;
    this.tickets = new Map(creeps.map((creep) => [creep.creepName, creep.ticketId]));
    this.targets = new Map(Object.entries(targets));
  }

  findCreeps(): CreepAssignment[] {
    return this.creeps.map((creep) => ({ ...creep, ticketId: this.tickets.get(creep.creepName) }));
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
}
