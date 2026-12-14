/**
 * État de la colonie utile au découpage des needs en tickets. C'est ici que viendront les
 * informations qui feront varier la stratégie de découpage (RCL, énergie disponible…).
 */
export interface PlanningContext {
  readonly creepCount: number;
}
