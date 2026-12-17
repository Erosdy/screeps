import type { ConstructionSiteState } from "./construction-site";

/** Accès à nos chantiers. */
export interface ConstructionSiteRepository {
  findAll(): ConstructionSiteState[];
}
