# 0006 — Économie de base : needs, tickets et creeps polyvalents

**Statut :** proposé (décembre 2026)

## Contexte

Jalon « Économie de base » (#11) : une colonie qui passe seule de RCL 1 à RCL 2. L'ADR 0004 pose que les tickets sont déduits du monde. Reste à décider comment un besoin devient du travail pour un ou plusieurs creeps, et comment les creeps s'organisent tant qu'ils sont tous identiques.

La v1 séparait le **need** (l'expression d'un besoin) du **ticket** (la tâche qu'un creep exécute). On garde cette idée : c'est l'endroit où l'on décide combien de creeps travaillent sur un même besoin. Ce qui coûtait cher en v1, c'était de persister et de synchroniser les deux couches dans `Memory`, pas leur séparation.

## Décision

### Need : ce dont la colonie a besoin

- Un need dit **quoi**, jamais **qui** ni **combien de creeps** : « l'extension X manque de 50 énergie », « le chantier Y a besoin de 3000 points », « le controller doit être upgradé ».
- Une source de needs par type (`FillNeedSource`, `BuildNeedSource`, `UpgradeNeedSource`) lit le monde via les repositories.
- Les needs sont recalculés à chaque tick et ne sont stockés nulle part.

### Ticket : le travail d'un creep

- Un `TicketPlanner` transforme les needs en tickets. Il décide du nombre de tickets, de leur taille et de leur priorité. Les valeurs qui règlent l'économie (taille des tickets, priorités, plafond par chantier, population cible, corps des creeps) sont regroupées dans `TicketConfig` et `SpawnConfig`, pour pouvoir les faire varier sans toucher à la logique. Ce sont des défauts : `Memory.config.spawn` et `Memory.config.ticket` les surchargent à chaud depuis la console, champ par champ, et un champ invalide retombe sur son défaut.
- **Un ticket = un creep.** Plusieurs creeps sur un besoin, c'est plusieurs tickets.
- Règles de découpage pour ce jalon :
  - fill : un ticket par tranche de 50 énergie manquante (la capacité d'un creep de base) ;
  - build : un ticket par tranche de 50 points restants, au plus 3 par chantier, pour tout chantier quel que soit le bâtiment (routes et containers dès le RCL 1) ;
  - upgrade : autant de tickets que de creeps, pour qu'aucun creep ne reste sans rien faire.
- Ids déterministes : `<type>:<cibleId>:<index>` (`build:5f3a…:0`, `build:5f3a…:1`). Quand un besoin diminue, les tickets aux index les plus grands disparaissent en premier.
- Priorités, du plus urgent au moins urgent : fill (spawn et extensions), build, upgrade.
- Exception : quand le controller a moins de `downgradeThreshold` ticks avant de perdre un niveau (6 000 par défaut), un seul ticket upgrade passe devant tous les autres. Sans ça, une room à un seul creep qui a toujours un chantier finit par perdre son niveau. Pas besoin de second seuil : le creep finit son trajet même une fois le seuil repassé, et un trajet rend des milliers de ticks.
- Les needs et les tickets sont recalculés à chaque tick. À RCL 1-2, une room ne compte qu'une poignée de structures, et `room.find` est déjà mis en cache par le moteur pendant le tick. Le calcul a sa propre section dans le profiler dès la première PR, pour suivre son coût CPU dans Grafana. S'il devient significatif, on passe au cache heap prévu par l'ADR 0004, invalidé par événement (structure construite, chantier posé…) avec un TTL en filet de sécurité.
- **Un ticket est terminé quand il n'est plus produit par le planner** : c'est le monde qui le dit, plus la dernière action du behaviour tree.

### Assignation

- L'assignation creep → ticket est la seule décision persistée : `Memory.creeps[nom].ticketId`.
- **Un ticket = un trajet complet**, comme en v1 : après une consommation, le ticket est résolu et sera régénéré si le besoin demeure. Récolter fait partie du ticket : un creep vide a déjà son ticket, ce qui permet de suivre son raisonnement de bout en bout.
- L'`AssignerService` ne connaît que le métier ticket ↔ creep. Chaque tick, il :
  1. libère le ticket d'un creep quand il n'existe plus (besoin satisfait ou réduit) ;
  2. donne à chaque creep sans ticket le ticket libre de plus haute priorité, le plus proche à priorité égale (distance à vol d'oiseau, pas de pathfinding).
- Le « comment » appartient à l'exécution du creep (behaviour tree) : elle signale la bascule au `WorkCycleService`, qui tient `Memory.creeps[nom].working` (vrai quand le creep devient plein, faux quand il redevient vide). En fin de trajet, il demande à l'`AssignerService` (`finishTrip`) de libérer le ticket. Le creep repart récolter sans attendre : la récolte n'a pas besoin du ticket, il en recevra un nouveau au tick suivant.
- `working` est nécessaire : à mi-chemin, un creep à moitié plein peut aller récolter comme consommer, et la photo du tick ne permet pas de les distinguer. Sans lui, un creep qui construit (plusieurs ticks pour se vider) repartirait récolter dès le premier tick de travail.
- Les priorités sont réévaluées à chaque trajet, sans préemption : un creep en route n'est jamais interrompu. Sans ça, les tickets upgrade (un par creep, toujours présents) garderaient les creeps pour toujours et les fill ne seraient jamais pris.
- Les assignations des creeps morts disparaissent avec leur mémoire (`PurgeDeadCreepsPhase`).

### Creeps polyvalents et énergie

- Tous les creeps ont le même corps (`WORK, CARRY, MOVE` tant que l'énergie le limite) et savent tout faire.
- **Un creep qui a besoin d'énergie va la récolter lui-même.** La récolte n'est pas un ticket.
- Tous les creeps suivent donc le même cycle : récolter, transporter, consommer. Un seul behaviour tree le porte (« vide ? va récolter jusqu'à être plein, puis va à la cible du ticket et consomme »). Seule la dernière action dépend du type de ticket : `transfer`, `build` ou `upgradeController`.
- Pour récolter, le creep réserve une place (`Memory.creeps[nom].sourceId`) à la source la plus proche qui en a encore une, ou à la plus proche tout court si toutes sont prises. Les places sont les cases praticables autour de la source. Le choix fait partie du « comment » : l'exécution demande au `SourceService` « je suis ici, où vais-je récolter ? » et rend la place en passant `working`. Les places prises se recomptent à chaque demande d'après les réservations des creeps vivants : pas de compteur qui dérive.
- Les mineurs statiques et les transporteurs (#13) introduiront des creeps spécialisés : « la source X doit être minée » deviendra alors un need, et la récolte un ticket.

### Spawn

- Population cible : le nombre de cases praticables autour des sources de la room, creeps présents dans la room comptés (en train de spawner compris). Ça évite les creeps inactifs faute de place pour récolter.
- Le spawn suit la même mécanique que les creeps, sans exception : un need spawn (creeps manquants), découpé en un ticket par creep manquant, exécuté par un behaviour tree (`HasSpawnTicket`, `HasEnoughEnergy`, `SpawnWorker`).
- L'assignation des tickets spawn n'est pas persistée : un spawn exécute son ticket dans le tick, puis il est occupé, ce que `Game` dit déjà. Elle est recalculée à chaque tick, ce qui réagit tout de suite à la mort d'un creep.
- Le spawn ne demande pas son énergie : le need fill existe déjà pour les spawns et extensions pas pleins.
- Corps : `WORK, CARRY, MOVE` répété autant que la capacité d'énergie de la room le permet (48 parts au plus). À zéro creep, on se contente de l'énergie disponible : sinon personne ne remplirait les extensions et la room ne redémarrerait jamais.
- Le spawn piloté par le volume de tickets en attente viendra avec l'économie stationnaire (#13).

### Ordre des phases

1. Purge des creeps morts.
2. Calcul des needs, puis des tickets.
3. Assignation des creeps.
4. Spawn (assignation et exécution).
5. Exécution des creeps.

## Alternatives rejetées

- **Fusionner need et ticket** : plus court, mais la source d'un besoin devrait décider du nombre de creeps, ce qui n'est pas son rôle.
- **Ticket partagé avec une capacité (n creeps par ticket)** : un seul objet par besoin, mais l'assignation doit compter les places restantes. Plusieurs tickets d'un creep chacun gardent l'assignation triviale.
- **Récolte en ticket dès RCL 1** : demande des containers ou de la logistique au sol, hors de portée à ce stade.
- **Persister needs et tickets dans `Memory`** : c'est ce qui a rendu la v1 lente et incohérente.

## Conséquences

- Chaque règle (source de needs, découpage, assignation) se teste seule, sans `Game`.
- Les behaviour trees reçoivent le creep et son ticket en contexte ; ils ne lisent pas les repositories, mais appellent les services pour signaler un événement (fin de trajet) ou demander une décision (source).
- La place est réservée dès que le creep part vers la source, pas quand il y arrive : ça évite que plusieurs creeps visent la dernière place.
- L'upgrade reçoit tous les creeps qui n'ont rien d'autre à faire. On le bridera si le controller absorbe l'énergie dont le spawn a besoin.
