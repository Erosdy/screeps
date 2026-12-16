import type { AssignerService } from "../assignment/assigner.service";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { SourceService } from "../room/source.service";
import type { TicketId } from "../ticket/ticket-id";
import type { CreepRepository } from "./creep.repository";

/**
 * Où en est le creep dans son trajet (ADR 0006) : récolter jusqu'à être plein, puis livrer
 * jusqu'à être vide. Appelé par le behaviour tree quand le trajet bascule.
 */
export class WorkCycleService {
  private readonly creeps: CreepRepository;
  private readonly sources: SourceService;
  private readonly assigner: AssignerService;
  private readonly log: Logger;

  constructor(creeps: CreepRepository, sources: SourceService, assigner: AssignerService, log: Logger) {
    this.creeps = creeps;
    this.sources = sources;
    this.assigner = assigner;
    this.log = log;
  }

  /** Le creep est plein : il rend sa place à la source et part livrer. */
  startDelivery(creepName: string, ticketId: string | undefined): void {
    this.creeps.setWorking(creepName, true);
    this.sources.releaseSource(creepName);
    this.log.debug(LogEvent.DeliveryStarted, { creep: creepName, ticketId });
  }

  /** Le creep est vide : le trajet est terminé, il repart récolter et son ticket redevient libre. */
  finishTrip(creepName: string, ticketId: TicketId | undefined): void {
    this.creeps.setWorking(creepName, false);
    if (ticketId !== undefined) {
      this.assigner.finishTrip(creepName, ticketId);
    }
  }
}
