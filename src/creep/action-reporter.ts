import { NodeStatus } from "../behaviour/node-status";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { ActionCounter } from "../metrics/action-counter";
import type { CreepAction } from "./creep-action";
import type { CreepContext } from "./creep-context";

/**
 * Traduit le code renvoyé par le jeu en statut de nœud, et en garde la trace.
 * `OK` et `ERR_TIRED` (le creep reprend son souffle) : l'action est en cours.
 * `expectedFailures` : échecs normaux en jeu (cible remplie par un autre creep, source épuisée),
 * qui font échouer le nœud sans log. Tout autre code est anormal et loggé en warn.
 * Chaque code, normal ou non, est compté pour les métriques.
 */
export class ActionReporter {
  private readonly logger: Logger;
  private readonly actionCounter: ActionCounter;

  constructor(logger: Logger, actionCounter: ActionCounter) {
    this.logger = logger;
    this.actionCounter = actionCounter;
  }

  status(
    code: ScreepsReturnCode | ERR_ACCESS_DENIED,
    action: CreepAction,
    context: CreepContext,
    expectedFailures: readonly (ScreepsReturnCode | ERR_ACCESS_DENIED)[] = [],
  ): NodeStatus {
    this.actionCounter.record(action, code);
    if (code === OK || code === ERR_TIRED) {
      return NodeStatus.Running;
    }
    if (!expectedFailures.includes(code)) {
      this.logger.warn(LogEvent.CreepActionFailed, {
        creep: context.creep.creepName,
        ticketId: context.ticket?.id,
        action,
        code,
      });
    }
    return NodeStatus.Failure;
  }
}
