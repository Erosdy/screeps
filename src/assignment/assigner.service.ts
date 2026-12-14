import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { Ticket } from "../ticket/ticket";
import type { AssignmentRepository } from "./assignment.repository";
import type { CreepAssignment } from "./creep-assignment";
import type { Position } from "./position";
import { ReleaseReason } from "./release-reason";

/** Distance retenue entre deux rooms différentes : plus loin que tout ce qui est dans la room. */
const OTHER_ROOM_RANGE = 50;

/** Distance à vol d'oiseau, comme `getRangeTo`, sans pathfinding. */
const rangeBetween = (a: Position, b: Position): number => {
  if (a.roomName !== b.roomName) {
    return OTHER_ROOM_RANGE;
  }
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
};

/** Un ticket libre et la position de sa cible. */
interface FreeTicket {
  readonly ticket: Ticket;
  readonly pos: Position;
}

/** Un creep plein est prêt à partir avec un ticket. */
const isFull = (creep: CreepAssignment): boolean =>
  creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;

/**
 * Répartit les tickets du tick entre les creeps (ADR 0006). Un ticket = un trajet :
 * 1. un creep vide n'a pas de ticket, il récolte ;
 * 2. un creep plein sans ticket prend le ticket libre de plus haute priorité, le plus proche à
 *    priorité égale ;
 * 3. un creep perd son ticket quand il est vide à nouveau (trajet terminé) ou quand le ticket
 *    n'existe plus.
 * Les priorités sont ainsi réévaluées à chaque trajet, sans interrompre un creep en route.
 * Assignations et libérations sont loggées en debug : fréquentes en temps normal, on les active
 * à chaud (`Memory.log`) pour retracer l'historique d'un creep.
 */
export class AssignerService {
  private readonly assignments: AssignmentRepository;
  private readonly log: Logger;

  constructor(assignments: AssignmentRepository, log: Logger) {
    this.assignments = assignments;
    this.log = log;
  }

  assign(tickets: readonly Ticket[]): void {
    const existingIds = new Set<string>(tickets.map((ticket) => ticket.id));
    const creeps: CreepAssignment[] = this.assignments.findCreeps();
    const takenIds = new Set<string>();
    const readyCreeps: CreepAssignment[] = [];

    for (const creep of creeps) {
      const ticketId: string | undefined = creep.ticketId;
      if (ticketId === undefined) {
        if (isFull(creep)) {
          readyCreeps.push(creep);
        }
        continue;
      }
      if (!existingIds.has(ticketId)) {
        this.release(creep.creepName, ticketId, ReleaseReason.Gone);
        continue;
      }
      if (creep.energy === 0) {
        this.release(creep.creepName, ticketId, ReleaseReason.Done);
        continue;
      }
      takenIds.add(ticketId);
    }

    const freeTickets: FreeTicket[] = this.findFreeTickets(tickets, takenIds);
    for (const creep of readyCreeps) {
      const best: FreeTicket | undefined = this.pickBest(creep, freeTickets);
      if (best === undefined) {
        return;
      }
      this.assignments.assign(creep.creepName, best.ticket.id);
      this.log.debug(LogEvent.TicketAssigned, {
        creep: creep.creepName,
        ticketId: best.ticket.id,
        range: rangeBetween(creep.pos, best.pos),
      });
      freeTickets.splice(freeTickets.indexOf(best), 1);
    }
  }

  private release(creepName: string, ticketId: string, reason: ReleaseReason): void {
    this.assignments.release(creepName);
    this.log.debug(LogEvent.TicketReleased, { creep: creepName, ticketId, reason });
  }

  /** Les tickets que personne ne tient, dont la cible est encore visible. */
  private findFreeTickets(tickets: readonly Ticket[], takenIds: ReadonlySet<string>): FreeTicket[] {
    const free: FreeTicket[] = [];
    for (const ticket of tickets) {
      if (takenIds.has(ticket.id)) {
        continue;
      }
      const pos: Position | undefined = this.assignments.findTargetPosition(ticket.targetId);
      if (pos !== undefined) {
        free.push({ ticket, pos });
      }
    }
    return free;
  }

  /** Le ticket de plus haute priorité, le plus proche du creep à priorité égale. */
  private pickBest(creep: CreepAssignment, freeTickets: readonly FreeTicket[]): FreeTicket | undefined {
    let best: FreeTicket | undefined;
    let bestRange = Infinity;
    for (const candidate of freeTickets) {
      const range: number = rangeBetween(creep.pos, candidate.pos);
      if (best === undefined) {
        best = candidate;
        bestRange = range;
        continue;
      }
      const higherPriority = candidate.ticket.priority > best.ticket.priority;
      const samePriorityCloser = candidate.ticket.priority === best.ticket.priority && range < bestRange;
      if (higherPriority || samePriorityCloser) {
        best = candidate;
        bestRange = range;
      }
    }
    return best;
  }
}
