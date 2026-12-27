import type { TrialConfig } from "./configs.ts";
import type { Terrain } from "./scenario-room.ts";

/** Un scénario : un terrain, une route ou non, et les réglages du bot. */
export interface Scenario {
  readonly terrain: Terrain;
  readonly hasRoad: boolean;
  readonly overrides: TrialConfig["overrides"];
}

export interface ScenarioCurve {
  readonly name: string;
  readonly points: readonly { readonly x: number; readonly scenario: Scenario }[];
}

/** Un paramètre qui varie, tous les autres restant à leur valeur témoin. */
export interface Sweep {
  /** Le paramètre qui varie. */
  readonly name: string;
  /**
   * Avec plusieurs courbes, chacune se compare à la première. Avec une seule, chaque point se
   * compare au premier.
   */
  readonly curves: readonly ScenarioCurve[];
}

/** La room témoin, d'où part chaque scénario. */
const CONTROL_TERRAIN: Terrain = { slots: 3, sourceDistance: 10, controllerDistance: 10, swampWidth: 0 };

/** Les réglages comparés quand c'est le terrain qui varie : une courbe chacun. */
const comparedConfigs: readonly TrialConfig[] = [
  { name: "creepsPerSlot 1", overrides: { spawn: { creepsPerSlot: 1 } } },
  { name: "creepsPerSlot 2", overrides: { spawn: { creepsPerSlot: 2 } } },
];

const varyTerrain = (name: string, parameter: keyof Terrain, values: readonly number[]): Sweep => ({
  name,
  curves: comparedConfigs.map((config) => ({
    name: config.name,
    points: values.map((x) => ({
      x,
      scenario: {
        terrain: { ...CONTROL_TERRAIN, [parameter]: x },
        hasRoad: false,
        overrides: config.overrides,
      },
    })),
  })),
});

/** Compare la room avec et sans route, avec les réglages par défaut du bot. */
const varyTerrainWithRoad = (name: string, parameter: keyof Terrain, values: readonly number[]): Sweep => ({
  name,
  curves: [false, true].map((hasRoad) => ({
    name: hasRoad ? "avec route" : "sans route",
    points: values.map((x) => ({
      x,
      scenario: { terrain: { ...CONTROL_TERRAIN, [parameter]: x }, hasRoad, overrides: {} },
    })),
  })),
});

/** Fait varier un réglage du bot dans la room témoin. */
const varySetting = (
  name: string,
  values: readonly number[],
  toOverrides: (value: number) => TrialConfig["overrides"],
): Sweep => ({
  name,
  curves: [
    {
      name,
      points: values.map((x) => ({
        x,
        scenario: { terrain: CONTROL_TERRAIN, hasRoad: false, overrides: toOverrides(x) },
      })),
    },
  ],
});

/** Les paramètres à faire varier : c'est ici qu'on en ajoute. */
export const sweeps: readonly Sweep[] = [
  varyTerrain("places autour de la source", "slots", [1, 2, 3, 5, 8]),
  varyTerrain("distance de la source", "sourceDistance", [5, 10, 20]),
  varyTerrain("distance du contrôleur", "controllerDistance", [5, 10, 20]),
  varyTerrain("largeur du marais", "swampWidth", [0, 2, 4, 8]),
  varyTerrainWithRoad("largeur du marais, avec et sans route", "swampWidth", [0, 1, 2]),
  varySetting("creepsPerSlot", [1, 1.33, 1.66, 2, 3], (creepsPerSlot) => ({ spawn: { creepsPerSlot } })),
];
