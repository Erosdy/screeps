/** Un controller qui nous appartient. */
export interface OwnedController {
  readonly id: Id<StructureController>;
  readonly roomName: string;
  /** Ticks avant de perdre un niveau si personne ne l'upgrade. */
  readonly ticksToDowngrade: number;
}
