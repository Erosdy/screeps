import type { CreepRepository } from "../creep/creep.repository";
import type { CreepState } from "../creep/creep-state";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { Position } from "../map/position";
import { rangeBetween } from "../map/range";
import type { CreepTicket } from "../ticket/ticket";
import type { TicketId } from "../ticket/ticket-id";
import type { TicketTargetRepository } from "../ticket/ticket-target.repository";
import { ReleaseReason } from "./release-reason";

/** Un ticket libre et la position de sa cible. */
interface FreeTicket {
  readonly ticket: CreepTicket;
  readonly pos: Position;
}

/**
 * Répartit les tickets du tick entre les creeps (ADR 0006). Un ticket = un trajet complet.
 * 1. libère le ticket d'un creep quand il n'existe plus ;
 * 2. donne à chaque creep sans ticket le ticket libre de plus haute priorité, le plus proche à
 *    priorité égale, qu'il soit vide ou plein.
 * Les priorités sont ainsi réévaluées à chaque trajet, sans interrompre un creep en route.
 * Assignations et libérations sont loggées en debug : fréquentes en temps normal, on les active
 * à chaud (`Memory.log`) pour retracer l'historique d'un creep.
 */
export class AssignerService {
  private readonly creeps: CreepRepository;
  private readonly targets: TicketTargetRepository;
  private readonly log: Logger;

  constructor(creeps: CreepRepository, targets: TicketTargetRepository, log: Logger) {
    this.creeps = creeps;
    this.targets = targets;
    this.log = log;
  }

  /**
   * Appelé par l'exécution du creep quand il a consommé toute son énergie : le trajet est
   * terminé, le ticket redevient libre.
   */
  finishTrip(creepName: string, ticketId: TicketId): void {
    this.creeps.clearTicket(creepName);
    this.log.debug(LogEvent.TicketReleased, { creep: creepName, ticketId, reason: ReleaseReason.Done });
  }

  assign(tickets: readonly CreepTicket[]): void {
    const existingIds = new Set<string>(tickets.map((ticket) => ticket.id));
    const creeps: CreepState[] = this.creeps.findReady();
    const takenIds = new Set<string>();
    const creepsWithoutTicket: CreepState[] = [];

    for (const creep of creeps) {
      const ticketId: string | undefined = creep.ticketId;
      if (ticketId === undefined) {
        creepsWithoutTicket.push(creep);
        continue;
      }
      if (!existingIds.has(ticketId)) {
        this.creeps.clearTicket(creep.creepName);
        this.log.debug(LogEvent.TicketReleased, {
          creep: creep.creepName,
          ticketId,
          reason: ReleaseReason.Gone,
        });
        creepsWithoutTicket.push(creep);
        continue;
      }
      takenIds.add(ticketId);
    }

    const freeTickets: FreeTicket[] = this.findFreeTickets(tickets, takenIds);
    for (const creep of creepsWithoutTicket) {
      const best: FreeTicket | undefined = this.pickBest(creep, freeTickets);
      if (best === undefined) {
        break;
      }
      this.creeps.setTicket(creep.creepName, best.ticket.id);
      this.log.debug(LogEvent.TicketAssigned, {
        creep: creep.creepName,
        ticketId: best.ticket.id,
        range: rangeBetween(creep.pos, best.pos),
      });
      freeTickets.splice(freeTickets.indexOf(best), 1);
    }
  }

  /** Les tickets que personne ne tient, dont la cible est encore visible. */
  private findFreeTickets(tickets: readonly CreepTicket[], takenIds: ReadonlySet<string>): FreeTicket[] {
    const free: FreeTicket[] = [];
    for (const ticket of tickets) {
      if (takenIds.has(ticket.id)) {
        continue;
      }
      const pos: Position | undefined = this.targets.findPosition(ticket.targetId);
      if (pos !== undefined) {
        free.push({ ticket, pos });
      }
    }
    return free;
  }

  /** Le ticket de plus haute priorité, le plus proche du creep à priorité égale. */
  private pickBest(creep: CreepState, freeTickets: readonly FreeTicket[]): FreeTicket | undefined {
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
