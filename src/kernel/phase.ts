import type { ProfileSection } from "./profile-section";

/**
 * Une étape de la boucle de jeu. Le kernel exécute les phases dans l'ordre, une fois par tick.
 */
export interface Phase {
  readonly name: ProfileSection;
  run(): void;
}
