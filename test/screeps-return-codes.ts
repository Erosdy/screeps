import { vi } from "vitest";

/** Codes de retour du jeu, globaux en jeu mais absents des tests : à appeler dans un `beforeEach`. */
export const stubScreepsReturnCodes = (): void => {
  vi.stubGlobal("OK", 0);
  vi.stubGlobal("ERR_NOT_FOUND", -5);
  vi.stubGlobal("ERR_NOT_ENOUGH_RESOURCES", -6);
  vi.stubGlobal("ERR_INVALID_TARGET", -7);
  vi.stubGlobal("ERR_FULL", -8);
  vi.stubGlobal("ERR_NOT_IN_RANGE", -9);
  vi.stubGlobal("ERR_TIRED", -11);
};
