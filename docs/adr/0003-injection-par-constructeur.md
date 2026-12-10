# 0003 — Injection par constructeur, sans décorateurs

**Statut :** accepté (décembre 2026)

## Contexte

La v1 utilisait des décorateurs `@Singleton` et `@Repository` et des appels `X.getInstance()` partout. C'est un _service locator_ plutôt que de l'inversion de contrôle, et ça impose des casts (`as unknown as`) qui contredisent la règle « pas de cast ».

## Décision

- Chaque classe reçoit ses dépendances par son constructeur, typées par des interfaces.
- Tout le câblage se fait dans une composition root unique, `src/main.ts`, exécutée une fois par global.
- Pas de décorateurs, pas de `reflect-metadata`.

## Question ouverte

Un petit conteneur DI typé (tokens `Token<T>`, sans réflexion) pourra remplacer le câblage manuel si celui-ci devient pénible. Tant qu'on a une dizaine de services, le câblage à la main suffit.
