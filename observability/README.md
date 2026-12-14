# Stack d'observabilité

Collecteur, Prometheus, Loki et Grafana en `docker compose` (#7). Les choix sont expliqués dans
[l'ADR 0007](../docs/adr/0007-stack-observabilite-hors-jeu.md).

```
bot ──► segment 90 ──(API HTTP, toutes les 20 s)──► collecteur ──(/metrics)──► Prometheus ──┐
    └─► console ─────(websocket)───────────────────► collecteur ──(push)──────► Loki ───────┴─► Grafana
```

## Lancer

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS) ou Docker avec le plugin compose (Linux).
Le bot doit tourner sur le serveur officiel ou sur un serveur privé : la simulation du navigateur n'expose pas d'API.

```sh
cd observability
cp .env.example .env        # PowerShell : Copy-Item .env.example .env
# renseigner SCREEPS_TOKEN et SCREEPS_SHARD dans .env
docker compose up -d --build
```

Puis ouvrir http://localhost:3000 : le dashboard « Screeps » est la page d'accueil, sans mot de passe.
Prometheus répond sur http://localhost:9090. Les ports ne sont ouverts que sur la machine locale.

Le token se crée sur screeps.com, Account > Auth tokens. Il lui faut au moins l'accès en lecture
aux memory segments et au websocket. Il reste dans `observability/.env`, ignoré par git.

```sh
docker compose logs -f collector   # journal du collecteur, en logfmt
docker compose down                # arrêter (les données restent dans les volumes)
docker compose down -v             # arrêter et effacer l'historique
```

Après une modification du collecteur : `docker compose up -d --build collector`.

## Ce qui est collecté

| Métrique Prometheus                       | Type      | Contenu                                                 |
| ----------------------------------------- | --------- | ------------------------------------------------------- |
| `screeps_tick_cpu_ms`                     | histogram | CPU par tick : moyenne, p95, nombre de ticks            |
| `screeps_section_cpu_ms_total{section}`   | counter   | CPU cumulé par section du profiler                      |
| `screeps_cpu_bucket`, `screeps_cpu_limit` | gauge     | Bucket et limite au dernier tick                        |
| `screeps_creeps`, `screeps_tick`          | gauge     | Nombre de creeps et dernier tick lu                     |
| `screeps_room_*{room}`                    | gauge     | RCL, progression, énergie et réserves par room possédée |
| `screeps_collector_*`                     | divers    | Santé du collecteur : lectures, ticks perdus, websocket |

Dans Loki, chaque ligne de console porte les labels `app="screeps"`, `shard`, `source` (`log`, `result`
ou `error`) et `lvl`. Les autres champs logfmt se filtrent à la lecture :

```logql
{app="screeps", lvl="error"} | logfmt | evt="phase.failed"
{app="screeps"} | logfmt | creep="Bob"
```

## Quand ça ne marche pas

| Symptôme                       | Où regarder                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| Plus de métriques dans Grafana | `segment.failed` dans les logs du collecteur, panneau « Dernière lecture du segment »      |
| Des trous dans les courbes     | `ticks.missed` : le bot a sauté des ticks (bucket vide) ou le collecteur lit trop rarement |
| Plus de logs dans Loki         | `console.disconnected`, `console.failed` (token sans droit websocket), `loki.push.failed`  |

Le segment garde les 30 derniers ticks, environ 1 min 30 de jeu : avec une lecture toutes les 20 s, aucun tick
n'est perdu. Le serveur officiel limite la lecture des segments à 360 par heure, d'où ce rythme.

## Serveur privé

Mettre `SCREEPS_URL=http://host.docker.internal:21025` dans `.env` si le serveur tourne sur la même machine.
Le serveur doit accepter l'authentification par token (par exemple avec `screepsmod-auth`).
