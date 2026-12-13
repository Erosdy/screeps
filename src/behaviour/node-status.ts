/**
 * Résultat d'un nœud de behaviour tree pour le tick courant.
 * Il n'y a pas de statut « terminé » : c'est le monde qui clôt un ticket (ADR 0006).
 */
export const NodeStatus = { Success: "success", Running: "running", Failure: "failure" } as const;
export type NodeStatus = (typeof NodeStatus)[keyof typeof NodeStatus];
