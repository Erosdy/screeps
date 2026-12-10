# 0001 — Repartir de zéro dans le même repo

**Statut :** accepté (décembre 2026)

## Contexte

La v1 visait une architecture « Spring-like » : singletons et repositories générés par décorateurs, persistance de tout l'état dans `Memory`. La revue a relevé des bugs de fond (cache heap pointant vers un `Memory` périmé, tickets terminés après un seul tick de travail, tickets orphelins quand un creep meurt) et un coût de typage élevé (`as unknown as` partout). Presque tout est à refaire.

## Décision

- La v1 est archivée sur la branche `legacy/v1`.
- `main` repart d'un socle vide : outillage récent, TypeScript strict, tests, lint.
- On garde le même repo pour conserver l'historique et les docs de débats de la v1.

## Alternatives rejetées

- **Nouveau repo** : perd le lien avec l'historique sans rien apporter.
- **`main` orpheline (sans historique)** : demande un force-push sur la branche par défaut.
- **Refonte progressive** : trop peu de code à conserver pour que ça vaille le coût.
