import { NodeStatus } from "../behaviour/node-status";
import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { CreepAction } from "./creep-action";
import type { CreepContext } from "./creep-context";

/**
 * Traduit le code renvoyé par le jeu en statut de nœud.
 * `OK` et `ERR_TIRED` (le creep reprend son souffle) : l'action est en cours.
 * `expectedFailures` : échecs normaux en jeu (cible remplie par un autre creep, source épuisée),
 * qui font échouer le nœud sans bruit. Tout autre code est anormal et loggé en warn.
 */
export const actionStatus = (
  code: ScreepsReturnCode | ERR_ACCESS_DENIED,
  action: CreepAction,
  context: CreepContext,
  log: Logger,
  expectedFailures: readonly (ScreepsReturnCode | ERR_ACCESS_DENIED)[] = [],
): NodeStatus => {
  if (code === OK || code === ERR_TIRED) {
    return NodeStatus.Running;
  }
  if (!expectedFailures.includes(code)) {
    log.warn(LogEvent.CreepActionFailed, {
      creep: context.creep.creepName,
      ticketId: context.ticket?.id,
      action,
      code,
    });
  }
  return NodeStatus.Failure;
};
