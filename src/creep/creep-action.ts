/** Les actions du jeu lancées par les creeps, telles qu'elles apparaissent dans les logs. */
export const CreepAction = {
  Move: "move",
  Harvest: "harvest",
  TransferEnergy: "transfer-energy",
  Build: "build",
  UpgradeController: "upgrade-controller",
} as const;
export type CreepAction = (typeof CreepAction)[keyof typeof CreepAction];
