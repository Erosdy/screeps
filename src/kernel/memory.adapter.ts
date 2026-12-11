/**
 * Force le parse de `Memory`. Le jeu le fait au premier accès de chaque tick ; le provoquer
 * explicitement permet au profiler d'en mesurer le coût au lieu de le laisser se cacher
 * dans la première phase qui lit `Memory`.
 */
export class MemoryAdapter {
  parse(): void {
    // L'accès suffit à déclencher le parse ; `Object.keys` évite une expression inutilisée.
    Object.keys(Memory);
  }
}
