import type { ConstructionSiteState } from "../room/construction-site";
import type { ConstructionSiteRepository } from "../room/construction-site.repository";
import { TicketType } from "../ticket/ticket-type";
import type { Need } from "./need";
import type { NeedSource } from "./need-source";

/** Un need build par chantier pas encore fini, quel que soit le bâtiment. */
export class BuildNeedSource implements NeedSource {
  private readonly constructionSiteRepository: ConstructionSiteRepository;

  constructor(constructionSiteRepository: ConstructionSiteRepository) {
    this.constructionSiteRepository = constructionSiteRepository;
  }

  collect(): Need[] {
    const needs: Need[] = [];
    const sites: ConstructionSiteState[] = this.constructionSiteRepository.findAll();
    for (const site of sites) {
      if (site.missing > 0) {
        needs.push({
          type: TicketType.Build,
          targetId: site.id,
          roomName: site.roomName,
          missing: site.missing,
        });
      }
    }
    return needs;
  }
}
