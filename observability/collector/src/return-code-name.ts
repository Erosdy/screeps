/** Noms des codes de retour du jeu, pour des labels lisibles dans Grafana. Valeurs figées par l'API Screeps. */
const RETURN_CODE_NAMES: Readonly<Record<string, string>> = {
  "0": "OK",
  "-1": "ERR_NOT_OWNER",
  "-2": "ERR_NO_PATH",
  "-3": "ERR_NAME_EXISTS",
  "-4": "ERR_BUSY",
  "-5": "ERR_NOT_FOUND",
  "-6": "ERR_NOT_ENOUGH_RESOURCES",
  "-7": "ERR_INVALID_TARGET",
  "-8": "ERR_FULL",
  "-9": "ERR_NOT_IN_RANGE",
  "-10": "ERR_INVALID_ARGS",
  "-11": "ERR_TIRED",
  "-12": "ERR_NO_BODYPART",
  "-14": "ERR_RCL_NOT_ENOUGH",
  "-15": "ERR_GCL_NOT_ENOUGH",
};

/** Le nom du code (`-11` → `ERR_TIRED`), ou le code lui-même s'il est inconnu. */
export const returnCodeName = (code: string): string => RETURN_CODE_NAMES[code] ?? code;
