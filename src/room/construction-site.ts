/** Un de nos chantiers, vu pour le tick courant. */
export interface ConstructionSiteState {
  readonly id: Id<ConstructionSite>;
  readonly roomName: string;
  /** Énergie qu'il reste à investir : un point de progression coûte une énergie. */
  readonly missing: number;
}
