import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { ActionCounter } from "../metrics/action-counter";
import type { SpawnActionsAdapter } from "./spawn-actions.adapter";
import type { SpawnContext } from "./spawn-context";
import { workerBodyFor } from "./worker-body";

/** Nom de l'action dans les métriques, à côté de celles des creeps. */
const SPAWN_ACTION = "spawn-creep";

/** Fabrique un creep polyvalent. Son nom (`<spawn>-<tick>`) est unique : un spawn par tick. */
export class SpawnWorkerNode implements BehaviourNode<SpawnContext> {
  private readonly spawnActionsAdapter: SpawnActionsAdapter;
  private readonly logger: Logger;
  private readonly actionCounter: ActionCounter;
  private readonly now: () => number;

  constructor(
    spawnActionsAdapter: SpawnActionsAdapter,
    logger: Logger,
    actionCounter: ActionCounter,
    now: () => number,
  ) {
    this.spawnActionsAdapter = spawnActionsAdapter;
    this.logger = logger;
    this.actionCounter = actionCounter;
    this.now = now;
  }

  tick(context: SpawnContext): NodeStatus {
    const { spawn, ticket } = context;
    const { parts, cost, budget } = workerBodyFor(context);
    const creepName = `${spawn.spawnName}-${String(this.now())}`;
    const code: ScreepsReturnCode = this.spawnActionsAdapter.spawnCreep(spawn.spawnName, creepName, parts);
    this.actionCounter.record(SPAWN_ACTION, code);
    if (code !== OK) {
      this.logger.warn(LogEvent.SpawnFailed, { spawn: spawn.spawnName, ticketId: ticket?.id, code });
      return NodeStatus.Failure;
    }
    this.logger.info(LogEvent.CreepSpawned, {
      creep: creepName,
      spawn: spawn.spawnName,
      ticketId: ticket?.id,
      parts: parts.length,
      cost,
      budget,
    });
    return NodeStatus.Success;
  }
}
