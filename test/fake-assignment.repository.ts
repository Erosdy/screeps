import type { AssignmentRepository } from "../src/assignment/assignment.repository";
import type { CreepAssignment } from "../src/assignment/creep-assignment";
import type { Position } from "../src/assignment/position";
import type { TicketId } from "../src/ticket/ticket-id";

/** Assignations en mémoire, pour tester l'`AssignerService` sans `Game` ni `Memory`. */
export class FakeAssignmentRepository implements AssignmentRepository {
  /** Ticket tenu par chaque creep, mis à jour par `assign` et `release`. */
  readonly tickets: Map<string, string | undefined>;
  private readonly positions: Map<string, Position>;
  private readonly targets: Map<string, Position>;

  constructor(creeps: readonly CreepAssignment[], targets: Readonly<Record<string, Position>>) {
    this.tickets = new Map(creeps.map((creep) => [creep.creepName, creep.ticketId]));
    this.positions = new Map(creeps.map((creep) => [creep.creepName, creep.pos]));
    this.targets = new Map(Object.entries(targets));
  }

  findCreeps(): CreepAssignment[] {
    const creeps: CreepAssignment[] = [];
    for (const [creepName, pos] of this.positions) {
      creeps.push({ creepName, ticketId: this.tickets.get(creepName), pos });
    }
    return creeps;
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
