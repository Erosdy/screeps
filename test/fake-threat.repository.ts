import type { RoomThreat } from "../src/threat/room-threat";
import type { ThreatRepository } from "../src/threat/threat.repository";

/** Menaces par room, modifiables entre deux appels pour simuler plusieurs ticks. */
export class FakeThreatRepository implements ThreatRepository {
  readonly threats = new Map<string, RoomThreat>();
  readonly destroyedIds = new Map<string, string[]>();

  findThreat(roomName: string): RoomThreat | undefined {
    return this.threats.get(roomName);
  }

  findDestroyedIds(roomName: string): string[] {
    return this.destroyedIds.get(roomName) ?? [];
  }
}
