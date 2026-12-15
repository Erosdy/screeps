# 0007 — Stack d'observabilité hors du jeu

**Statut :** accepté (décembre 2026)

## Contexte

Le bot publie ses métriques par tick dans le memory segment 90 (30 derniers ticks) et ses logs en logfmt sur la console (ADR 0005). On veut des courbes et une recherche dans les logs hors du jeu, lançables sous Windows (#7).

## Décision

- Tout tourne en `docker compose` dans `observability/` : un **collecteur** maison, **Prometheus**, **Loki** et **Grafana**, dashboard et sources provisionnés. Grafana et Prometheus n'écoutent que sur la machine locale.
- Le collecteur est en TypeScript, exécuté directement par Node (types retirés à l'exécution) : **aucune dépendance**, aucune étape de build. Il est vérifié par `npm run check` comme le bot.
- **Métriques : Prometheus plutôt qu'InfluxDB.** Prometheus ne garde qu'une valeur par scrape alors que le segment contient chaque tick. Le collecteur dédoublonne les ticks (par `t`) et transforme le CPU en **histogramme et compteurs** : la moyenne, le p95 et le CPU par section se calculent sans perdre de tick. L'état du jeu (bucket, énergie, RCL) reste en jauges au dernier tick. InfluxDB aurait gardé chaque tick, mais au prix d'un second langage de requête et d'un service de plus à administrer.
- **Logs : websocket console vers Loki.** Le collecteur s'abonne à `user:<id>/console` et pousse chaque ligne telle quelle. Seuls `shard`, `source` et `lvl` sont des labels ; `evt`, `creep`, `ticketId` se filtrent avec `| logfmt`, pour garder peu de flux. La sortie de logs dans un memory segment, envisagée par l'ADR 0005, n'est pas nécessaire.
- Les lignes portent l'heure de réception : le tick reste dans le champ `t`.
- Lecture du segment toutes les 20 s : la moitié du quota du serveur officiel (360 par heure), et bien moins que les 30 ticks gardés.

## Conséquences

- Changer le format du segment demande d'incrémenter `FORMAT_VERSION` côté bot et `SUPPORTED_VERSION` côté collecteur : un format inconnu est refusé (`segment.failed`) plutôt que mal lu.
- Le p95 est approché : sa précision dépend des bornes de l'histogramme.
- Les compteurs repartent de zéro à chaque redémarrage du collecteur, ce que `rate()` gère.
