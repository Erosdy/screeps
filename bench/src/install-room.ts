import type { World } from "screeps-server-mockup";
import mockup from "screeps-server-mockup";
import type { RoomLayout } from "./rooms.ts";

/** Les sources d'une room neutre, comme dans les rooms du mockup : le jeu les agrandit une fois la room prise. */
const NEUTRAL_SOURCE = { energy: 1000, energyCapacity: 1000, ticksToRegeneration: 300 };

/** Remplace le contenu d'une room du mockup par celui d'une room fabriquée. */
export const installRoom = async (world: World, roomName: string, layout: RoomLayout): Promise<void> => {
  const terrain = new mockup.TerrainMatrix();
  for (const wall of layout.walls) {
    terrain.set(wall.x, wall.y, "wall");
  }
  for (const swamp of layout.swamps) {
    terrain.set(swamp.x, swamp.y, "swamp");
  }
  const { db } = await world.load();
  await db["rooms.objects"].removeWhere({ room: roomName });
  await world.setTerrain(roomName, terrain);
  await world.addRoomObject(roomName, "source", layout.source.x, layout.source.y, NEUTRAL_SOURCE);
  await world.addRoomObject(roomName, "controller", layout.controller.x, layout.controller.y, { level: 0 });
};
