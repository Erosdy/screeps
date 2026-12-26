/** Parts d'un creep hostile qui disent ce qu'il peut nous faire. Mêmes valeurs que les constantes Screeps. */
export const HostilePart = {
  Attack: "attack",
  RangedAttack: "ranged_attack",
  Heal: "heal",
  Work: "work",
  Claim: "claim",
} as const;
export type HostilePart = (typeof HostilePart)[keyof typeof HostilePart];
