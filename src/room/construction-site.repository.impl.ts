import type { ConstructionSiteState } from "./construction-site";
import type { ConstructionSiteRepository } from "./construction-site.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class ConstructionSiteRepositoryImpl implements ConstructionSiteRepository {
  findAll(): ConstructionSiteState[] {
    const sites: ConstructionSite[] = Object.values(Game.constructionSites);
    return sites.map((site) => ({
      id: site.id,
      roomName: site.pos.roomName,
      missing: site.progressTotal - site.progress,
    }));
  }
}
