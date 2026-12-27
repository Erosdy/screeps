# 0008 — Placement des extensions

**Statut :** proposé (décembre 2026)

## Contexte

Au RCL 2, le contrôleur permet 5 extensions de 50 énergie. Avec les 300 du spawn, la room atteint 550 : le coût exact d'un mineur de 5 WORK et 1 MOVE, qui vide seul une source. Jusqu'ici le bot construisait les chantiers posés à la main mais n'en posait aucun.

## Décision

- Une phase `plan-buildings` compare les extensions construites à celles que permet le niveau du contrôleur, et pose la suivante. Rien n'est écrit dans `Memory` : les extensions déjà posées se relisent dans `Game` (ADR 0002).
- **Un seul chantier à la fois par room**, quel que soit son type. Une extension finie sert aussitôt, alors que cinq chantiers entamés ne servent à rien. Un chantier posé à la main passe donc avant.
- **La case la plus proche du spawn à pied**, trouvée en visitant les cases de proche en proche à partir du spawn. Elle doit être :
  - sur le damier du spawn, pour que les creeps passent en diagonale entre les extensions ;
  - libre, et ni à côté du spawn, ni à côté d'une source ou du contrôleur, où des creeps travaillent ;
  - pas le seul passage entre deux zones, pour ne pas boucher un couloir.

## Conséquences

- La position ne dépend que du terrain et des structures : on peut la rejouer dans un test.
- Le parcours ne tourne que lorsqu'il faut poser un chantier. Seule une room sans aucune case possible le rejouerait à chaque tick.
- `site.placed` et `site.failed` disent où un chantier est posé, combien il en reste, et pourquoi aucun ne l'est.
- Construire passe avant améliorer le contrôleur. Avec un seul creep, le contrôleur n'est plus alimenté du tout et la room redescend au RCL 1, 5000 ticks après son arrivée au RCL 2.

## Alternatives écartées

- **Un plan de base dessiné d'avance** (« stamp ») : utile quand il faudra placer beaucoup de bâtiments, trop tôt pour cinq extensions, et il ne rentre pas dans toutes les rooms.
- **Garder les positions dans `Memory`** : elles se recalculent, et un plan enregistré se périme dès qu'on pose un bâtiment à la main.
