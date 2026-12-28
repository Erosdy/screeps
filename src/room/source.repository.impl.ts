import type { HarvestSource } from "./harvest-source";
import type { RoomRepository } from "./room.repository";
import type { SourceRepository } from "./source.repository";

/** Bord praticable de la map : les cases 0 et 49 sont des sorties de room. */
const MIN_COORD = 1;
const MAX_COORD = 48;

/** Nombre de cases praticables autour d'une position (murs et bords de map exclus). */
const countSlots = (terrain: RoomTerrain, x: number, y: number): number => {
  let slots = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx;
      const ny = y + dy;
      const isCenter = dx === 0 && dy === 0;
      const isInside = nx >= MIN_COORD && nx <= MAX_COORD && ny >= MIN_COORD && ny <= MAX_COORD;
      if (!isCenter && isInside && terrain.get(nx, ny) !== TERRAIN_MASK_WALL) {
        slots++;
      }
    }
  }
  return slots;
};

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class SourceRepositoryImpl implements SourceRepository {
  private readonly roomRepository: RoomRepository;

  constructor(roomRepository: RoomRepository) {
    this.roomRepository = roomRepository;
  }

  findAll(): HarvestSource[] {
    const harvestSources: HarvestSource[] = [];
    const roomNames: string[] = this.roomRepository.findOwnedNames();
    for (const roomName of roomNames) {
      const room: Room | undefined = Game.rooms[roomName];
      if (room === undefined) {
        continue;
      }
      const terrain: RoomTerrain = Game.map.getRoomTerrain(roomName);
      const sources: Source[] = room.find(FIND_SOURCES);
      for (const source of sources) {
        harvestSources.push({
          id: source.id,
          pos: { x: source.pos.x, y: source.pos.y, roomName },
          slots: countSlots(terrain, source.pos.x, source.pos.y),
        });
      }
    }
    return harvestSources;
  }
}
