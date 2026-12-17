/**
 * Compte les résultats des actions lancées dans le jeu pendant le tick, par action et par code
 * (`move:-11` pour un `moveTo` qui renvoie `ERR_TIRED`). En heap, vidé par les métriques à la fin
 * de chaque tick : un global reset ne perd que le tick en cours.
 * Codes tolérés compris : c'est leur volume qui répond à « pourquoi ce creep est si lent ? ».
 */
export class ActionCounter {
  private counts = new Map<string, number>();

  record(action: string, code: number): void {
    const key = `${action}:${String(code)}`;
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
  }

  /** Les compteurs du tick, remis à zéro pour le suivant. */
  drain(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const [key, count] of this.counts) {
      counts[key] = count;
    }
    this.counts = new Map<string, number>();
    return counts;
  }
}
