/**
 * Les actions du jeu qu'un spawn peut lancer. Seul endroit de l'exécution des spawns qui touche
 * `Game`. Renvoie le code du jeu, `ERR_NOT_FOUND` si le spawn n'existe plus.
 */
export interface SpawnActionsAdapter {
  spawnCreep(spawnName: string, creepName: string, body: BodyPartConstant[]): ScreepsReturnCode;
}
