/** D'où vient l'énergie qu'on dépense pour le prochain creep, et donc sa taille. */
export const SpawnBudget = {
  /** Cas normal : la capacité pleine de la room, pour des creeps aussi gros que possible. */
  Capacity: "capacity",
  /** Zéro creep dans la room : l'énergie disponible, sinon la room ne redémarrerait jamais. */
  Recovery: "recovery",
} as const;
export type SpawnBudget = (typeof SpawnBudget)[keyof typeof SpawnBudget];
