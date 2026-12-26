/**
 * Coût en énergie de chaque part de corps, recopié de la constante Screeps `BODYPART_COST` :
 * il ne change jamais, et la recopie évite d'avoir à simuler cette globale dans chaque test.
 */
export const BodyPartCost: Readonly<Record<BodyPartConstant, number>> = {
  move: 50,
  work: 100,
  carry: 50,
  attack: 80,
  ranged_attack: 150,
  heal: 250,
  claim: 600,
  tough: 10,
};
