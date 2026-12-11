/** État d'une room possédée à la fin d'un tick. */
export interface RoomMetrics {
  readonly rcl: number;
  readonly progress: number;
  readonly progressTotal: number;
  readonly energy: number;
  readonly energyCapacity: number;
}
