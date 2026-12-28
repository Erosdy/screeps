/**
 * Un tick tel que le bot l'écrit dans le segment (format v1, voir `src/metrics/tick-metrics.ts`).
 * Le type est recopié et non importé : c'est un format d'échange versionné, pas du code partagé.
 */
export interface SegmentTick {
  readonly t: number;
  readonly cpu: {
    /** CPU du tick en millisecondes CPU. */
    readonly total: number;
    /** CPU par section du profiler. Une section absente n'a pas tourné ce tick-là. */
    readonly sections: Readonly<Record<string, number>>;
  };
  readonly bucket: number;
  readonly cpuLimit: number;
  readonly creeps: number;
  /** Résultats des actions du tick : `<action>:<code>` → nombre. Absent avant la version du bot qui l'ajoute. */
  readonly actions?: Readonly<Record<string, number>>;
  /** Tickets par room puis par type. Absent avant la version du bot qui l'ajoute. */
  readonly tickets?: Readonly<Record<string, Readonly<Record<string, SegmentTicketCounts>>>>;
  readonly rooms: Readonly<Record<string, SegmentRoom>>;
}

export interface SegmentRoom {
  readonly rcl: number;
  readonly progress: number;
  readonly progressTotal: number;
  readonly energy: number;
  readonly energyCapacity: number;
  readonly storedEnergy: number;
  readonly storedEnergyCapacity: number;
  readonly creepsHarvesting: number;
  readonly creepsDelivering: number;
  readonly creepsWaiting: number;
  readonly creepsTarget: number;
  /** Ticks avant que le controller perde un niveau. Absent avant la version du bot qui l'ajoute, comme le suivant. */
  readonly ticksToDowngrade?: number;
  /** Sous ce nombre de ticks, un ticket upgrade passe devant les autres. */
  readonly downgradeThreshold?: number;
  /** Nos spawns dans la room. Absent avant la version du bot qui l'ajoute, comme les deux suivants. */
  readonly spawns?: number;
  /** Creeps hostiles présents. */
  readonly hostiles?: number;
  /** Parts de ces hostiles, par type (`attack`, `heal`…). */
  readonly hostileParts?: Readonly<Record<string, number>>;
  /** Sources de la room, par id. Absent avant la version du bot qui l'ajoute. */
  readonly sources?: Readonly<Record<string, SegmentSource>>;
}

export interface SegmentTicketCounts {
  readonly total: number;
  readonly assigned: number;
}

export interface SegmentSource {
  readonly energy: number;
  readonly energyCapacity: number;
  readonly slots: number;
  readonly reserved: number;
}
