# Bot Screeps — guide pour les agents

Bot [Screeps](https://screeps.com) en TypeScript strict. La v1 (architecture « Spring-like ») est archivée sur la branche `legacy/v1`.

## Commandes

- `npm run check` : typecheck, lint, format et tests. Doit passer avant chaque PR.
- `npm run build` : bundle dans `dist/main.js`.
- `npm run push` / `npm run push:sim` : build puis envoi via `screeps.json` (jamais commité, voir `screeps.example.json`).

## Architecture

- `src/main.ts` est la **composition root** : tout le câblage se fait là, par injection par constructeur. Pas de décorateurs, pas de `getInstance()`.
- La boucle est un `Kernel` qui exécute des `Phase` dans l'ordre. Une phase qui plante n'arrête pas les autres.
- Trois couches, organisées par domaine (`src/<domaine>/`) :
  1. **Repositories / adaptateurs** : seuls à lire ou écrire `Memory`, `Game` et les caches heap.
  2. **Services** : la logique métier. Ne touchent jamais `Memory` ni `Game` directement.
  3. **Exécution** : behaviour trees sans état, réévalués à chaque tick.

## Règles propres à Screeps

- Le code de haut niveau des modules s'exécute une fois par global, pas à chaque tick. `loop()` est appelé à chaque tick.
- `Game` et `Memory` sont recréés à chaque tick : ne jamais garder de référence vers eux ni vers leurs objets. On garde des ids ou des noms, et on passe des getters (`() => Memory.creeps`) aux repositories.
- Persistance (voir `docs/adr/0002`) :
  - `Memory` : seulement ce qu'on ne peut pas retrouver en relisant `Game` (décisions prises, infos de rooms hors vision, plans stables). Chaque octet coûte du CPU à chaque tick.
  - Heap : ce qui se recalcule mais coûte cher. Doit être reconstructible après un global reset.
  - Rien : ce qui est bon marché ou propre à un tick.
- Caches : d'abord pas de cache, puis TTL comme filet de sécurité et invalidation par événement. On ne cache qu'après avoir mesuré.

## Conventions

- Fichiers en kebab-case avec suffixe de rôle (`ticket.repository.ts`, `assigner.service.ts`, `purge-dead-creeps.phase.ts`).
- Pas de `any`, pas de `as` sauf inévitable et commenté, pas de `!` non-null.
- Code et commentaires en français, identifiants en anglais.
- Les décisions structurantes sont écrites en ADR courts dans `docs/adr/`. La dette et les idées vont en issues GitHub.
- Méthode : make it work, make it right, make it fast. YAGNI.
