import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { rangeBetween } from "../map/range";
import type { HarvestSource } from "../room/harvest-source";
import type { SourceService } from "../room/source.service";
import type { ActionReporter } from "./action-reporter";
import { CreepAction } from "./creep-action";
import type { CreepActionsAdapter } from "./creep-actions.adapter";
import type { CreepContext } from "./creep-context";

/**
 * Va au contact de la source réservée, ou en réserve une. Réussit une fois au contact, échoue
 * s'il n'y a aucune source.
 */
export class MoveToSourceNode implements BehaviourNode<CreepContext> {
  private readonly sourceService: SourceService;
  private readonly creepActionsAdapter: CreepActionsAdapter;
  private readonly actionReporter: ActionReporter;

  constructor(
    sourceService: SourceService,
    creepActionsAdapter: CreepActionsAdapter,
    actionReporter: ActionReporter,
  ) {
    this.sourceService = sourceService;
    this.creepActionsAdapter = creepActionsAdapter;
    this.actionReporter = actionReporter;
  }

  tick(context: CreepContext): NodeStatus {
    const { creep } = context;
    const source: HarvestSource | undefined = this.sourceService.harvestSourceFor(creep);
    if (source === undefined) {
      return NodeStatus.Failure;
    }
    context.source = source;
    if (rangeBetween(creep.pos, source.pos) <= 1) {
      return NodeStatus.Success;
    }
    const code: ScreepsReturnCode = this.creepActionsAdapter.moveTo(creep.creepName, source.pos, 1);
    return this.actionReporter.status(code, CreepAction.Move, context);
  }
}
