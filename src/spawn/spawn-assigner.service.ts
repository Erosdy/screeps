import type { SpawnTicket } from "../ticket/ticket";
import type { SpawnAssignment } from "./spawn-assignment";
import type { SpawnRepository } from "./spawn.repository";
import type { SpawnState } from "./spawn-state";

/**
 * Donne à chaque spawn libre un ticket spawn de sa room. Rien n'est persisté : un spawn exécute
 * son ticket dans le tick, puis il est occupé, ce que `Game` dit déjà. Tout est donc recalculé à
 * chaque tick, ce qui réagit tout de suite à la mort d'un creep.
 */
export class SpawnAssignerService {
  private readonly spawnRepository: SpawnRepository;

  constructor(spawnRepository: SpawnRepository) {
    this.spawnRepository = spawnRepository;
  }

  assign(tickets: readonly SpawnTicket[]): SpawnAssignment[] {
    const freeTickets: SpawnTicket[] = [...tickets];
    const spawns: SpawnState[] = this.spawnRepository.findFree();
    const assignments: SpawnAssignment[] = [];
    for (const spawn of spawns) {
      const index: number = freeTickets.findIndex((ticket) => ticket.roomName === spawn.roomName);
      const ticket: SpawnTicket | undefined = index === -1 ? undefined : freeTickets.splice(index, 1)[0];
      assignments.push({ spawn, ticket });
    }
    return assignments;
  }
}
