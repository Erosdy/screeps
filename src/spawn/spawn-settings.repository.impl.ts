import { overrideNumber, overrideSection } from "../config/override-fields";
import { BodyPartCost } from "./body-part-cost";
import { SpawnConfig } from "./spawn-config";
import type { SpawnSettings } from "./spawn-settings";
import type { SpawnSettingsRepository } from "./spawn-settings.repository";

const isBodyPart = (value: unknown): value is BodyPartConstant =>
  typeof value === "string" && Object.keys(BodyPartCost).includes(value);

const isPositive = (value: number): boolean => value > 0;
const isNaturalNumber = (value: number): boolean => Number.isInteger(value) && value >= 0;
const isCount = (value: number): boolean => Number.isInteger(value) && value >= 1;

/** Le motif surchargé s'il ne contient que des parts valides, sinon celui par défaut. */
const overridePattern = (value: unknown): readonly BodyPartConstant[] => {
  if (!Array.isArray(value) || value.length === 0 || !value.every(isBodyPart)) {
    return SpawnConfig.workerPattern;
  }
  return value;
};

/** Relit `Memory.config.spawn` à chaque appel. */
export class SpawnSettingsRepositoryImpl implements SpawnSettingsRepository {
  get(): SpawnSettings {
    const section: Readonly<Record<string, unknown>> = overrideSection("spawn");
    return {
      creepsPerSlot: overrideNumber(section, "creepsPerSlot", SpawnConfig.creepsPerSlot, isPositive),
      recoveryBelowCreeps: overrideNumber(
        section,
        "recoveryBelowCreeps",
        SpawnConfig.recoveryBelowCreeps,
        isNaturalNumber,
      ),
      workerPattern: overridePattern(section["workerPattern"]),
      maxPatterns: overrideNumber(section, "maxPatterns", SpawnConfig.maxPatterns, isCount),
    };
  }
}
