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
  private readonly creepRepository: CreepRepository;
  private readonly sourceService: SourceService;
  private readonly assignerService: AssignerService;
  private readonly logger: Logger;

  constructor(
    creepRepository: CreepRepository,
    sourceService: SourceService,
    assignerService: AssignerService,
    logger: Logger,
  ) {
    this.creepRepository = creepRepository;
    this.sourceService = sourceService;
    this.assignerService = assignerService;
    this.logger = logger;
  }

  /** Le creep est plein : il rend sa place à la source et part livrer. */
  startDelivery(creepName: string, ticketId: string | undefined): void {
    this.creepRepository.setWorking(creepName, true);
    this.sourceService.releaseSource(creepName);
    this.logger.debug(LogEvent.DeliveryStarted, { creep: creepName, ticketId });
  }

  /** Le creep est vide : le trajet est terminé, il repart récolter et son ticket redevient libre. */
  finishTrip(creepName: string, ticketId: TicketId | undefined): void {
    this.creepRepository.setWorking(creepName, false);
    if (ticketId !== undefined) {
      this.assignerService.finishTrip(creepName, ticketId);
    }
  }
}
