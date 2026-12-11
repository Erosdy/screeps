/** Segment de `RawMemory` où sont publiées les métriques, lu par l'outil externe (#7). */
export interface MetricsSegmentRepository {
  write(content: string): void;
}
