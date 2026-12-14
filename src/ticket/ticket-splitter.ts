import type { Need } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";

/**
 * Règle de découpage d'un type de need en tickets : décide combien de creeps travaillent sur
 * le besoin (ADR 0006). Les index des tickets partent de 0 : quand un besoin diminue, ce sont
 * les tickets aux plus grands index qui disparaissent.
 */
export interface TicketSplitter<N extends Need> {
  split(need: N, context: PlanningContext): Ticket[];
}
