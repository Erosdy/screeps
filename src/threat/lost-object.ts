/** Un de nos creeps ou une de nos structures, détruit au tick précédent. */
export interface LostObject {
  readonly roomName: string;
  readonly id: string;
  /** `creep`, ou le type de la structure (`spawn`, `extension`…). */
  readonly type: string;
  /** Nom du creep ; `undefined` pour une structure. */
  readonly creepName: string | undefined;
}
