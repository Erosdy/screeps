import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceRepository } from "../room/source.repository";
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

const isFull = (creep: CreepAssignment): boolean =>
  creep.energyCapacity > 0 && creep.energy >= creep.energyCapacity;

/**
 * Répartit les tickets du tick entre les creeps (ADR 0006). Un ticket = un trajet complet :
 * 1. un creep sans ticket prend le ticket libre de plus haute priorité, le plus proche à
 *    priorité égale, qu'il soit vide ou plein ;
 * 2. il récolte jusqu'à être plein (`working` passe à vrai), puis consomme jusqu'à être vide
 *    (`working` repasse à faux) ;
 * 3. il lâche son ticket à la fin du trajet, ou plus tôt si le ticket n'existe plus ;
 * 4. pour récolter, il réserve une place à la source la plus proche qui en a encore (la plus
 *    proche tout court si toutes sont prises) et la rend en passant `working`.
 * Les priorités sont ainsi réévaluées à chaque trajet, sans interrompre un creep en route.
 * Assignations et libérations sont loggées en debug : fréquentes en temps normal, on les active
 * à chaud (`Memory.log`) pour retracer l'historique d'un creep.
 */
export class AssignerService {
  private readonly assignments: AssignmentRepository;
  private readonly sources: SourceRepository;
  private readonly log: Logger;

  constructor(assignments: AssignmentRepository, sources: SourceRepository, log: Logger) {
    this.assignments = assignments;
    this.sources = sources;
    this.log = log;
  }

  assign(tickets: readonly Ticket[]): void {
    const existingIds = new Set<string>(tickets.map((ticket) => ticket.id));
    const creeps: CreepAssignment[] = this.assignments.findCreeps();
    const takenIds = new Set<string>();
    const readyCreeps: CreepAssignment[] = [];
    const harvestSources: HarvestSource[] = this.sources.findAll();
    const reservedSlots = new Map<string, number>();
    const creepsWithoutSource: CreepAssignment[] = [];

    for (const creep of creeps) {
      const working: boolean = this.updateWorking(creep);
      const tripFinished = creep.working && !working;
      this.sortSourceReservation(creep, working, harvestSources, reservedSlots, creepsWithoutSource);
      const ticketId: string | undefined = creep.ticketId;
      if (ticketId === undefined) {
        readyCreeps.push(creep);
        continue;
      }
      if (tripFinished) {
        this.release(creep.creepName, ticketId, ReleaseReason.Done);
        readyCreeps.push(creep);
        continue;
      }
      if (!existingIds.has(ticketId)) {
        this.release(creep.creepName, ticketId, ReleaseReason.Gone);
        readyCreeps.push(creep);
        continue;
      }
      takenIds.add(ticketId);
    }

    for (const creep of creepsWithoutSource) {
      this.reserveSource(creep, harvestSources, reservedSlots);
    }

    const freeTickets: FreeTicket[] = this.findFreeTickets(tickets, takenIds);
    for (const creep of readyCreeps) {
      const best: FreeTicket | undefined = this.pickBest(creep, freeTickets);
      if (best === undefined) {
        break;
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

  /**
   * Bascule `working` : vrai quand le creep devient plein, faux quand il redevient vide.
   * Renvoie la nouvelle valeur.
   */
  private updateWorking(creep: CreepAssignment): boolean {
    if (!creep.working && isFull(creep)) {
      this.assignments.setWorking(creep.creepName, true);
      return true;
    }
    if (creep.working && creep.energy === 0) {
      this.assignments.setWorking(creep.creepName, false);
      return false;
    }
    return creep.working;
  }

  /**
   * Rend la place d'un creep qui passe `working`, compte celle d'un creep qui récolte, et note
   * ceux qui doivent encore en réserver une.
   */
  private sortSourceReservation(
    creep: CreepAssignment,
    working: boolean,
    harvestSources: readonly HarvestSource[],
    reservedSlots: Map<string, number>,
    creepsWithoutSource: CreepAssignment[],
  ): void {
    const sourceId: string | undefined = creep.sourceId;
    if (working) {
      if (sourceId !== undefined) {
        this.assignments.setSource(creep.creepName, undefined);
      }
      return;
    }
    const sourceStillExists = harvestSources.some((source) => source.id === sourceId);
    if (sourceId !== undefined && sourceStillExists) {
      reservedSlots.set(sourceId, (reservedSlots.get(sourceId) ?? 0) + 1);
      return;
    }
    creepsWithoutSource.push(creep);
  }

  /** La source la plus proche qui a une place libre, ou la plus proche tout court si tout est pris. */
  private reserveSource(
    creep: CreepAssignment,
    harvestSources: readonly HarvestSource[],
    reservedSlots: Map<string, number>,
  ): void {
    const hasFreeSlot = (source: HarvestSource): boolean =>
      (reservedSlots.get(source.id) ?? 0) < source.slots;
    const freeSources: HarvestSource[] = harvestSources.filter(hasFreeSlot);
    const candidates: readonly HarvestSource[] = freeSources.length > 0 ? freeSources : harvestSources;
    const closest: HarvestSource | undefined = this.findClosest(creep.pos, candidates);
    if (closest === undefined) {
      return;
    }
    this.assignments.setSource(creep.creepName, closest.id);
    reservedSlots.set(closest.id, (reservedSlots.get(closest.id) ?? 0) + 1);
  }

  private findClosest(from: Position, harvestSources: readonly HarvestSource[]): HarvestSource | undefined {
    let closest: HarvestSource | undefined;
    let closestRange = Infinity;
    for (const source of harvestSources) {
      const range: number = rangeBetween(from, source.pos);
      if (range < closestRange) {
        closest = source;
        closestRange = range;
      }
    }
    return closest;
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
