# 0005 — Logs : événements nommés en logfmt

**Statut :** accepté (décembre 2026)

## Contexte

On veut pouvoir répondre aux questions qu'on se pose quand ça casse (« pourquoi cette phase plante, et depuis quel tick ? »), d'abord dans la console du jeu, puis dans Loki (#7). Chaque ligne de console coûte du CPU.

## Décision

- Un log est un **événement** : un identifiant stable (`phase.failed`, `creep.purged`) suivi de champs à plat. Pas de phrase libre : on filtre sur l'identifiant, et le texte ne change pas sous nos pieds.
- Les identifiants sont déclarés dans un catalogue unique, `LogEvent` (`src/log/log-event.ts`), et le `Logger` n'accepte qu'eux : pas de faute de frappe possible, et la liste complète se lit au même endroit.
- Format **logfmt** (`t=12 lvl=info evt=creep.purged creep=Bob`) : plus court que JSON, lisible dans la console, parsé nativement par Loki.
- Champs toujours présents : `t` (tick), `lvl`, `evt`. Le contexte s'ajoute au cas par cas ou se lie une fois avec `logger.with({ ... })`. Les identifiants de corrélation (`creep`, `ticketId`) sont des champs comme les autres.
- Niveaux `error`, `warn`, `info`, `debug`. Config par défaut en dur dans `main.ts`, surchargeable à chaud depuis la console : `Memory.log = { level: "debug", maxLinesPerTick: 50, sinks: ["console"] }`. Un champ invalide retombe sur son défaut.
- Plafond de lignes par tick (20 par défaut) : le surplus est compté et résumé par un `log.dropped`. Un tick normal ne devrait écrire aucune ligne.
- Les sorties sont interchangeables (`sinks`). Seule la console existe : le collecteur de #7 la lit par le websocket (ADR 0007).
- Ce qui évolue en continu (CPU, bucket, énergie) est une **métrique**, pas un log.

## Événements

| Événement                     | Niveau                    | Question à laquelle il répond                                                        |
| ----------------------------- | ------------------------- | ------------------------------------------------------------------------------------ |
| `phase.failed`                | error                     | Pourquoi cette phase plante, et depuis quel tick ?                                   |
| `global.reset`                | info                      | Est-ce que mon dernier merge tourne vraiment ? (`build`)                             |
| `creep.purged`                | info                      | Quand ce creep a-t-il disparu ?                                                      |
| `log.level.changed`           | info                      | Pourquoi je ne vois plus (ou soudain) mes logs debug ?                               |
| `metrics.failed`              | error                     | Pourquoi Grafana n'a plus de données ?                                               |
| `log.dropped`                 | warn                      | Est-ce qu'on a perdu des logs ce tick-là ?                                           |
| `ticket.assigned`             | debug                     | Pourquoi ce creep fait des allers-retours ?                                          |
| `ticket.released`             | debug                     | Pourquoi ce creep fait des allers-retours ?                                          |
| `source.reserved`             | debug                     | Pourquoi tous mes creeps s'entassent sur la même source ?                            |
| `work-cycle.delivery_started` | debug                     | Pourquoi ce creep plein ne part pas livrer ?                                         |
| `creep.action_failed`         | warn                      | Pourquoi ce creep reste planté sur place ?                                           |
| `creep.spawned`               | info                      | Quand et avec quel corps ce creep est-il né ?                                        |
| `spawn.failed`                | warn                      | Pourquoi ma room ne spawn pas alors qu'il manque des creeps ?                        |
| `room.hostiles_seen`          | warn                      | Qui m'a attaqué, quand et avec quoi ? (`owners`, parts)                              |
| `room.hostiles_left`          | info                      | Combien de temps l'attaque a-t-elle duré ? (`ticks`)                                 |
| `structure.destroyed`         | warn, error pour un spawn | Qu'est-ce que j'ai perdu ?                                                           |
| `creep.killed`                | warn                      | Ce creep est-il mort au combat ou de vieillesse ?                                    |
| `colony.dead`                 | error                     | Depuis quand ma colonie est-elle morte ?                                             |
| `colony.revived`              | info                      | Combien de temps est-elle restée morte ? (`ticks`)                                   |
| `config.changed`              | info                      | Quel réglage ai-je changé juste avant que cette courbe bouge ? (`key`, `from`, `to`) |

Les codes de retour normaux en jeu (`ERR_TIRED` dans un marais, `ERR_NOT_ENOUGH_RESOURCES` sur une source à sec, `ERR_FULL`) ne sont pas loggés : ils se répètent à chaque tick. Ils sont comptés dans la métrique `screeps_actions_total{action, code}`, qui répond à « pourquoi ce creep est si lent ? ». L'état des sources (énergie, places, réservations) est aussi en métriques. Les hostiles présents, leurs parts et nos spawns par room aussi : le log dit quand une attaque commence, la métrique montre son évolution.
