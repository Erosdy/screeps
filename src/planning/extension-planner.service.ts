import { LogEvent } from "../log/log-event";
import type { Logger } from "../log/logger";
import type { Position } from "../map/position";
import { rangeBetween } from "../map/range";
import type { ConstructionSiteState } from "../room/construction-site";
import type { ConstructionSiteRepository } from "../room/construction-site.repository";
import type { RoomRepository } from "../room/room.repository";
import type { BuildingActionsAdapter } from "./building-actions.adapter";
import { findExtensionPosition } from "./extension-position";
import type { RoomLayout } from "./room-layout";
import type { RoomLayoutRepository } from "./room-layout.repository";

/**
 * Pose les extensions permises par le niveau du contrôleur (ADR 0008), un chantier à la fois par
 * room : les creeps finissent une extension, qui sert aussitôt, avant de commencer la suivante.
 */
export class ExtensionPlannerService {
  private readonly roomRepository: RoomRepository;
  private readonly constructionSiteRepository: ConstructionSiteRepository;
  private readonly roomLayoutRepository: RoomLayoutRepository;
  private readonly buildingActionsAdapter: BuildingActionsAdapter;
  private readonly logger: Logger;
  /** Dernier échec loggé par room, pour ne pas répéter le même à chaque tick. */
  private readonly lastFailures = new Map<string, string>();

  constructor(
    roomRepository: RoomRepository,
    constructionSiteRepository: ConstructionSiteRepository,
    roomLayoutRepository: RoomLayoutRepository,
    buildingActionsAdapter: BuildingActionsAdapter,
    logger: Logger,
  ) {
    this.roomRepository = roomRepository;
    this.constructionSiteRepository = constructionSiteRepository;
    this.roomLayoutRepository = roomLayoutRepository;
    this.buildingActionsAdapter = buildingActionsAdapter;
    this.logger = logger;
  }

  planAll(): void {
    const sites: ConstructionSiteState[] = this.constructionSiteRepository.findAll();
    const busyRooms = new Set<string>(sites.map((site) => site.roomName));
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      if (!busyRooms.has(roomName)) {
        this.plan(roomName);
      }
    }
  }

  private plan(roomName: string): void {
    const layout: RoomLayout | undefined = this.roomLayoutRepository.find(roomName);
    if (layout === undefined || layout.extensions >= layout.maxExtensions) {
      return;
    }
    const pos: Position | undefined = findExtensionPosition(layout);
    if (pos === undefined) {
      this.logFailure(roomName, "no_position");
      return;
    }
    const code: ScreepsReturnCode = this.buildingActionsAdapter.placeSite(pos, STRUCTURE_EXTENSION);
    if (code !== OK) {
      this.logFailure(roomName, "refused", { x: pos.x, y: pos.y, code });
      return;
    }
    this.lastFailures.delete(roomName);
    this.logger.info(LogEvent.SitePlaced, {
      room: roomName,
      structureType: STRUCTURE_EXTENSION,
      x: pos.x,
      y: pos.y,
      spawnRange: rangeBetween(layout.spawnPos, pos),
      built: layout.extensions,
      max: layout.maxExtensions,
    });
  }

  private logFailure(
    roomName: string,
    reason: "no_position" | "refused",
    details: { x?: number; y?: number; code?: ScreepsReturnCode } = {},
  ): void {
    const failure = `${reason}:${String(details.code)}`;
    if (this.lastFailures.get(roomName) === failure) {
      return;
    }
    this.lastFailures.set(roomName, failure);
    this.logger.warn(LogEvent.SiteFailed, {
      room: roomName,
      structureType: STRUCTURE_EXTENSION,
      reason,
      ...details,
    });
  }
}
