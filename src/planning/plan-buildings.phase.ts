import type { Phase } from "../kernel/phase";
import { ProfileSection } from "../kernel/profile-section";
import type { ExtensionPlannerService } from "./extension-planner.service";

/** Pose les chantiers. Un chantier posé n'est visible, donc transformé en tickets, qu'au tick suivant. */
export class PlanBuildingsPhase implements Phase {
  readonly name = ProfileSection.PlanBuildings;

  private readonly extensionPlannerService: ExtensionPlannerService;

  constructor(extensionPlannerService: ExtensionPlannerService) {
    this.extensionPlannerService = extensionPlannerService;
  }

  run(): void {
    this.extensionPlannerService.planAll();
  }
}
