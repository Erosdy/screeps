import type { OwnedController } from "./owned-controller";

/** Accès aux controllers. */
export interface ControllerRepository {
  findOwned(): OwnedController[];
}
