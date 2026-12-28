# Bot Screeps — guide pour les agents

Bot [Screeps](https://screeps.com) en TypeScript strict. La v1 (architecture « Spring-like ») est archivée sur la branche `legacy/v1`.

## Commandes

- `npm run check` : typecheck, lint, format et tests. Doit passer avant chaque PR.
- `npm run build` : bundle dans `dist/main.js`.
- `npm run push` / `npm run push:sim` : build puis envoi via `screeps.json` (jamais commité, voir `screeps.example.json`).
- `observability/` : collecteur, Prometheus, Loki et Grafana en docker compose, voir son README. Le collecteur est vérifié par `npm run check`.
- `npm run bench` : compare des configs du bot sur un serveur privé, dans Docker, voir `bench/README.md`. `npm run bench:sweep` fait varier un paramètre à la fois. Hors de la CI.
- Déploiement : la CI (`.github/workflows`) vérifie chaque PR ; chaque merge dans `main` est déployé automatiquement sur le serveur officiel avec le secret `SCREEPS_TOKEN`. Le merge est le feu vert de Rodolphe : un agent ne merge jamais lui-même.

## Architecture

- **Composition root** : `src/main.ts` assemble les couches, câblées une par une dans `src/composition/` (`createRepositories`, `createServices`…), par injection par constructeur. C'est le seul endroit qui fait des `new` de dépendances. Pas de décorateurs, pas de `getInstance()`, pas de singleton exporté par module.
- La boucle est un `Kernel` qui exécute des `Phase` dans l'ordre. Une phase qui plante n'arrête pas les autres.
- Trois couches, organisées par domaine (`src/<domaine>/`) :
  1. **Repositories / adaptateurs** : seuls à lire ou écrire `Memory`, `Game` et les caches heap.
  2. **Services** : la logique métier. Ne touchent jamais `Memory` ni `Game` directement.
  3. **Exécution** : behaviour trees sans état, réévalués à chaque tick.

## Règles propres à Screeps

- Le code de haut niveau des modules s'exécute une fois par global, pas à chaque tick. `loop()` est appelé à chaque tick.
- `Game` et `Memory` sont recréés à chaque tick : ne jamais garder de référence vers eux ni vers leurs objets. On garde des ids ou des noms. Les repositories lisent `Memory` et `Game` directement dans chaque méthode, sans jamais stocker la valeur dans un champ.
- Persistance (voir `docs/adr/0002`) :
  - `Memory` : seulement ce qu'on ne peut pas retrouver en relisant `Game` (décisions prises, infos de rooms hors vision, plans stables). Chaque octet coûte du CPU à chaque tick.
  - Heap : ce qui se recalcule mais coûte cher. Doit être reconstructible après un global reset.
  - Rien : ce qui est bon marché ou propre à un tick.
- Caches : d'abord pas de cache, puis TTL comme filet de sécurité et invalidation par événement. On ne cache qu'après avoir mesuré.

## Conventions

- Fichiers en kebab-case avec suffixe de rôle (`ticket.repository.ts`, `assigner.service.ts`, `purge-dead-creeps.phase.ts`).
- Une seule chose exportée principale par fichier (classe, interface ou type).
- Interfaces nommées d'après le domaine, sans préfixe `I` : `TicketRepository` dans `ticket.repository.ts`.
- Implémentation unique : suffixe `Impl` (`TicketRepositoryImpl` dans `ticket.repository.impl.ts`). Doublures de test : préfixe `Fake`, dans `test/`. Les tests de repositories simulent `Memory` et `Game` avec `vi.stubGlobal`.
- Pas d'interface tant qu'il n'y a qu'une implémentation et aucun besoin de doublure (YAGNI).
- Pas d'`enum` : un objet `as const` et le type union dérivé, à la manière des constantes Screeps :
  ```ts
  export const TicketType = { Build: "build", Repair: "repair" } as const;
  export type TicketType = (typeof TicketType)[keyof typeof TicketType];
  ```
- Un champ injecté porte le nom de son type en camelCase, et le paramètre du constructeur aussi (`threatRepository: ThreatRepository`, `logger: Logger`, `ticketBoard: TicketBoard`) : à la relecture sans IDE, le nom dit ce qu'est le champ. Pour un type générique, on nomme ce qu'il contient (`creepTree: BehaviourNode<CreepContext>`, `fillTicketSplitter: TicketSplitter<FillNeed>`).
- Pas de propriétés déclarées dans le constructeur (`constructor(private readonly x: X)`) : les champs sont déclarés dans le corps de la classe puis assignés.
- Pas de `any`, pas de `as` sauf inévitable et commenté, pas de `!` non-null.
- Code et commentaires en français, identifiants en anglais.
- Les décisions structurantes sont écrites en ADR courts dans `docs/adr/`. La dette et les idées vont en issues GitHub.
- Méthode : make it work, make it right, make it fast. YAGNI.
- Chaque PR se vérifie par des tests unitaires, pas au banc d'essai : il prend trop de temps. Le banc sert à la fin de chaque jalon, pour optimiser l'ensemble.
- La lisibilité prime. On ne la sacrifie au CPU qu'après une mesure du profiler, et la version optimisée reste isolée dans une fonction bien nommée, avec un commentaire qui dit pourquoi. En pratique :
  - une boucle itère sur une variable nommée, pas sur le résultat d'un appel (`const rooms: Room[] = Object.values(Game.rooms); for (const room of rooms)`) ;
  - une variable déclare son type quand il ne se devine pas en lisant la partie droite, car on relit souvent sans IDE : appels à l'API Screeps (`const structures: AnyStructure[] = room.find(FIND_STRUCTURES)`), lectures qui peuvent être `undefined`, retours de nos repositories et services. Pas d'annotation quand c'est évident (`Math.ceil`, littéral, `new`) ;
  - `map` et `filter` pour une transformation simple, une boucle quand il y a de la logique ou des effets de bord ; pas de `reduce` astucieux ni de longue chaîne ;
  - des retours anticipés plutôt que des `if` imbriqués ;
  - un nom clair plutôt qu'un commentaire qui explique un nom flou.
- Une PR = une seule chose (une fonctionnalité, un correctif, un refacto ou un changement d'outillage). Ce qui sort du sujet va dans une autre PR ou dans une issue.
- Logs : chaque PR de fonctionnalité liste 2 ou 3 questions qu'on se posera quand ça cassera (« pourquoi ce chantier n'avance pas ? »). On logge les événements qui y répondent, structurés et avec un identifiant de corrélation (ex. `ticketId`). Les valeurs qui évoluent sont des métriques, pas des logs.
