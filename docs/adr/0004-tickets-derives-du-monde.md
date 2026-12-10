# 0004 — Tickets déduits de l'état du monde

**Statut :** accepté (décembre 2026), pas encore implémenté

## Contexte

En v1, un humain saisissait des inputs JSON, transformés en needs puis en tickets, tous persistés dans `Memory`. La saisie était pénible (copier-coller d'ids) et la persistance coûteuse.

## Décision

- Le bot déduit les tickets de l'état du monde : chantier → ticket build, structure à remplir → ticket fill, controller → upgrade, etc.
- Les tickets vivent dans le heap et sont reconstruits après un reset.
- Les ids de ticket sont **déterministes** (`build:<siteId>`), pour que l'assignation persistée en `Memory` pointe toujours vers le bon ticket après reconstruction.
- Chaque type de ticket a un prédicat « terminé ? » évalué sur le monde. Ce n'est plus la dernière action du behaviour tree qui décide.
- Les assignations des creeps morts sont libérées à chaque tick.

## Inputs humains

- Le jeu lui-même : poser un chantier suffit.
- Les flags, avec une convention de nom ou de couleur, pour les intentions de plus haut niveau.
- Des commandes console typées (`cmd.status()`…) pour le debug.
