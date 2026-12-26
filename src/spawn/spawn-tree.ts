import type { BehaviourNode } from "../behaviour/behaviour-node";
import { SequenceNode } from "../behaviour/sequence.node";
import type { Logger } from "../log/logger";
import type { ActionCounter } from "../metrics/action-counter";
import { HasEnoughEnergyNode } from "./has-enough-energy.node";
import { HasSpawnTicketNode } from "./has-spawn-ticket.node";
import type { SpawnActionsAdapter } from "./spawn-actions.adapter";
import type { SpawnContext } from "./spawn-context";
import { SpawnWorkerNode } from "./spawn-worker.node";

/**
 * L'arbre des spawns : `Sequence [HasSpawnTicket, HasEnoughEnergy, SpawnWorker]`. Simple, mais
 * il garde le même fonctionnement que les creeps : need, ticket, puis behaviour tree.
 */
export const buildSpawnTree = (
  spawnActionsAdapter: SpawnActionsAdapter,
  logger: Logger,
  actionCounter: ActionCounter,
  now: () => number,
): BehaviourNode<SpawnContext> =>
  new SequenceNode<SpawnContext>([
    new HasSpawnTicketNode(),
    new HasEnoughEnergyNode(),
    new SpawnWorkerNode(spawnActionsAdapter, logger, actionCounter, now),
  ]);
