/** Un spawn ou une extension, vu pour le tick courant. */
export interface EnergyStructure {
  readonly id: Id<StructureSpawn | StructureExtension>;
  readonly roomName: string;
  /** Place libre pour l'énergie. */
  readonly missing: number;
}
