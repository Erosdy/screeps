import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import type { Logger } from "../log/logger";
import { rangeBetween } from "../map/range";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceService } from "../room/source.service";
import { actionStatus } from "./action-status";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/**
 * Va au contact de la source réservée, ou en réserve une. Réussit une fois au contact, échoue
 * s'il n'y a aucune source.
 */
export class MoveToSourceNode implements BehaviourNode<CreepContext> {
  private readonly sources: SourceService;
  private readonly actions: CreepActionsAdapter;
  private readonly log: Logger;

  constructor(sources: SourceService, actions: CreepActionsAdapter, log: Logger) {
    this.sources = sources;
    this.actions = actions;
    this.log = log;
  }

  tick(context: CreepContext): NodeStatus {
    const { creep } = context;
    const source: HarvestSource | undefined = this.sources.harvestSourceFor(creep);
    if (source === undefined) {
      return NodeStatus.Failure;
    }
    context.source = source;
    if (rangeBetween(creep.pos, source.pos) <= 1) {
      return NodeStatus.Success;
    }
    const code: ScreepsReturnCode = this.actions.moveTo(creep.creepName, source.pos, 1);
    return actionStatus(code, CreepAction.Move, context, this.log);
  }
}
