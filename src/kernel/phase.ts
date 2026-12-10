/**
 * Une étape de la boucle de jeu. Le kernel exécute les phases dans l'ordre, une fois par tick.
 */
export interface Phase {
  readonly name: string;
  run(): void;
}
