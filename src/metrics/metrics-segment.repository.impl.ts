import type { MetricsSegmentRepository } from "./metrics-segment.repository";

/**
 * Écrit dans un memory segment, hors de `Memory` : il n'est ni parsé ni sérialisé
 * par le jeu à chaque tick. Écrire ne demande pas d'activer le segment.
 */
export class MetricsSegmentRepositoryImpl implements MetricsSegmentRepository {
  private readonly segmentId: number;

  constructor(segmentId: number) {
    this.segmentId = segmentId;
  }

  write(content: string): void {
    RawMemory.segments[this.segmentId] = content;
  }
}
