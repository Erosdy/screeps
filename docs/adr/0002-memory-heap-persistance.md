# 0002 — Ce qu'on persiste, et où

**Statut :** accepté (décembre 2026)

## Contexte

Screeps offre trois durées de vie :

- **`Memory`** : JSON parsé au premier accès de chaque tick (nouvel objet à chaque fois) et resérialisé en fin de tick. Survit à tout, mais chaque octet coûte du CPU à chaque tick.
- **Heap (global)** : variables JS normales. Survivent d'un tick à l'autre jusqu'au prochain global reset (push de code, ou à l'initiative du serveur).
- **Tick** : `Game` et tous ses objets sont recréés à chaque tick.

## Décision

> On persiste dans `Memory` uniquement ce qu'on ne peut pas retrouver en relisant `Game`.

- **`Memory`** : décisions prises (assignation creep → ticket), infos de rooms hors vision, plans stables et coûteux.
- **Heap** : ce qui se recalcule mais coûte cher (tickets, index, chemins, CostMatrix). Doit être reconstructible au premier tick après un reset.
- **Nulle part** : ce qui est bon marché ou propre à un tick (objets `Game`, résultats de `find`).

Les repositories cachent ce choix aux services. Leur contrat rend explicites la durée de vie (objets `Game` valables pour le tick seulement) et la fraîcheur (données en cache).

Les caches suivent cet ordre : pas de cache tant que le profiler ne montre pas de problème, puis invalidation par événement avec un TTL comme filet de sécurité.

## Conséquences

- Les repositories lisent `Memory` et `Game` dans chaque méthode, sans jamais en garder de référence dans un champ.
- Toute donnée heap doit avoir un chemin de reconstruction testé.
