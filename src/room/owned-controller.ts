/** Un controller qui nous appartient. */
export interface OwnedController {
  readonly id: Id<StructureController>;
  readonly roomName: string;
}
