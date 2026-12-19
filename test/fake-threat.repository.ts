import type { LostObject } from "../src/threat/lost-object";
import type { RoomThreat } from "../src/threat/room-threat";
import type { ThreatRepository } from "../src/threat/threat.repository";

/** Menaces du tick, modifiables entre deux appels pour simuler plusieurs ticks. */
export class FakeThreatRepository implements ThreatRepository {
  roomThreats: RoomThreat[] = [];
  losses: LostObject[] = [];

  findRoomThreats(): RoomThreat[] {
    return this.roomThreats;
  }

  findLosses(): LostObject[] {
    return this.losses;
  }
}
