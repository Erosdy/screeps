import type { LostObject } from "../src/threat/lost-object";
import type { RoomThreat } from "../src/threat/room-threat";
import type { ThreatRepository } from "../src/threat/threat.repository";

/** Menaces par room, modifiables entre deux appels pour simuler plusieurs ticks. */
export class FakeThreatRepository implements ThreatRepository {
  readonly threats = new Map<string, RoomThreat>();
  readonly losses = new Map<string, LostObject[]>();

  findThreat(roomName: string): RoomThreat | undefined {
    return this.threats.get(roomName);
  }

  findLosses(roomName: string): LostObject[] {
    return this.losses.get(roomName) ?? [];
  }
}
