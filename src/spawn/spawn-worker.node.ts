import type { BehaviourNode } from "../behaviour/behaviour-node";
import { NodeStatus } from "../behaviour/node-status";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { SpawnActionsAdapter } from "./spawn-actions.adapter";
import type { SpawnContext } from "./spawn-context";
import { workerBodyFor } from "./worker-body";

/** Fabrique un creep polyvalent. Son nom (`<spawn>-<tick>`) est unique : un spawn par tick. */
export class SpawnWorkerNode implements BehaviourNode<SpawnContext> {
  private readonly actions: SpawnActionsAdapter;
  private readonly log: Logger;
  private readonly now: () => number;

  constructor(actions: SpawnActionsAdapter, log: Logger, now: () => number) {
    this.actions = actions;
    this.log = log;
    this.now = now;
  }

  tick(context: SpawnContext): NodeStatus {
    const { spawn, ticket } = context;
    const { parts, cost, budget } = workerBodyFor(context);
    const creepName = `${spawn.spawnName}-${String(this.now())}`;
    const code: ScreepsReturnCode = this.actions.spawnCreep(spawn.spawnName, creepName, parts);
    if (code !== OK) {
      this.log.warn(LogEvent.SpawnFailed, { spawn: spawn.spawnName, ticketId: ticket?.id, code });
      return NodeStatus.Failure;
    }
    this.log.info(LogEvent.CreepSpawned, {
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
