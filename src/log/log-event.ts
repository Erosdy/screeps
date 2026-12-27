/**
 * Catalogue des événements de log. Un nom passe par ici pour être loggé : pas de faute de frappe
 * possible, et on voit d'un coup d'œil tout ce qu'on peut filtrer dans Loki. Voir l'ADR 0005.
 */
export const LogEvent = {
  /** Une phase a levé une exception ; les suivantes ont quand même tourné. */
  PhaseFailed: "phase.failed",
  /** Premier tick après un global reset, avec le hash du build qui tourne. */
  GlobalReset: "global.reset",
  /** La mémoire d'un creep mort a été nettoyée. */
  CreepPurged: "creep.purged",
  /** Le seuil de log a changé via `Memory.log`. */
  LogLevelChanged: "log.level.changed",
  /** La collecte ou la publication des métriques a planté : plus de données côté Grafana. */
  MetricsFailed: "metrics.failed",
  /** Le plafond de lignes du tick a été atteint ; `n` lignes ont été perdues. */
  LogDropped: "log.dropped",
  /** Un creep a reçu un ticket ; `range` est sa distance à la cible au moment du choix. */
  TicketAssigned: "ticket.assigned",
  /** Un creep a perdu son ticket : trajet terminé (`reason=done`) ou ticket disparu (`reason=gone`). */
  TicketReleased: "ticket.released",
  /** Un creep a réservé une place à une source ; `freeSlots` ≤ 0 : il fait la queue. */
  SourceReserved: "source.reserved",
  /** Un creep plein part livrer son ticket. */
  DeliveryStarted: "work-cycle.delivery_started",
  /** Le jeu a refusé une action d'un creep pour une raison anormale (`code` : code Screeps). */
  CreepActionFailed: "creep.action_failed",
  /**
   * Un spawn a lancé la fabrication d'un creep (`parts` : nombre de parts, `cost` : énergie,
   * `budget` : pourquoi cette taille, voir `SpawnBudget`).
   */
  CreepSpawned: "creep.spawned",
  /** Le jeu a refusé un spawn (`code` : code Screeps). */
  SpawnFailed: "spawn.failed",
  /** Des creeps hostiles viennent d'entrer dans une de nos rooms (loggé une fois par présence). */
  HostilesSeen: "room.hostiles_seen",
  /** Les hostiles sont partis ; `ticks` : durée de leur présence. */
  HostilesLeft: "room.hostiles_left",
  /** Une de nos structures a été détruite ; en error si c'est un spawn. */
  StructureDestroyed: "structure.destroyed",
  /** Un de nos creeps a été tué (la mort de vieillesse n'en est pas). */
  CreepKilled: "creep.killed",
  /** Plus aucun spawn ni creep : la colonie ne peut plus repartir seule. */
  ColonyDead: "colony.dead",
  /** La colonie a de nouveau un spawn ou un creep ; `ticks` : durée de la mort. */
  ColonyRevived: "colony.revived",
  /**
   * Un chantier a été posé (`built` : bâtiments de ce type déjà construits, `max` : permis par le
   * niveau du contrôleur, `spawnRange` : distance au spawn).
   */
  SitePlaced: "site.placed",
  /** Un chantier permis n'a pas pu être posé (`reason=no_position` ou `refused` avec le `code` du jeu). */
  SiteFailed: "site.failed",
  /** Un réglage de la colonie a changé via `Memory.config` (`key`, `from`, `to`). */
  ConfigChanged: "config.changed",
} as const;
export type LogEvent = (typeof LogEvent)[keyof typeof LogEvent];
