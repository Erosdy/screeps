import { describe, expect, it } from "vitest";
import type { LogConfig } from "../src/log/log-config";
import { LogWriter } from "../src/log/log-writer";
import { LoggerImpl } from "../src/log/logger.impl";

const config = (overrides: Partial<LogConfig> = {}): LogConfig => ({
  level: "info",
  maxLinesPerTick: 20,
  sinks: ["console"],
  ...overrides,
});

const setup = (initial: LogConfig = config()) => {
  const lines: string[] = [];
  const writer = new LogWriter({ console: { write: (line) => lines.push(line) } }, initial);
  return { lines, writer, logger: new LoggerImpl(writer) };
};

describe("LogWriter et LoggerImpl", () => {
  it("préfixe chaque ligne par le tick, le niveau et l'événement", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(42, config());

    logger.info("creep.purged", { creep: "Bob" });

    expect(lines).toEqual(["t=42 lvl=info evt=creep.purged creep=Bob"]);
  });

  it("ignore les niveaux plus bavards que le seuil", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(1, config({ level: "warn" }));
    lines.length = 0;

    logger.info("ignored");
    logger.debug("ignored");
    logger.warn("kept");
    logger.error("kept");

    expect(lines).toHaveLength(2);
  });

  it("ajoute le contexte lié par with, surchargeable à l'appel", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(1, config());

    logger.with({ room: "W1N1", phase: "a" }).info("evt", { phase: "b" });

    expect(lines).toEqual(["t=1 lvl=info evt=evt room=W1N1 phase=b"]);
  });

  it("plafonne les lignes du tick et résume le reste par log.dropped", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(7, config({ maxLinesPerTick: 2 }));

    for (let i = 0; i < 5; i++) {
      logger.info("spam", { i });
    }
    writer.endTick();

    expect(lines).toEqual([
      "t=7 lvl=info evt=spam i=0",
      "t=7 lvl=info evt=spam i=1",
      "t=7 lvl=warn evt=log.dropped n=3 max=2",
    ]);
  });

  it("remet le compteur à zéro à chaque tick", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(1, config({ maxLinesPerTick: 1 }));
    logger.info("a");
    writer.endTick();
    writer.beginTick(2, config({ maxLinesPerTick: 1 }));
    logger.info("b");
    writer.endTick();

    expect(lines).toEqual(["t=1 lvl=info evt=a", "t=2 lvl=info evt=b"]);
  });

  it("journalise log.level.changed même si le nouveau seuil le masquerait", () => {
    const { lines, writer } = setup();
    writer.beginTick(1, config());
    writer.beginTick(2, config({ level: "error" }));
    writer.beginTick(3, config({ level: "error" }));

    expect(lines).toEqual(["t=2 lvl=info evt=log.level.changed from=info to=error"]);
  });

  it("n'écrit nulle part quand aucune sortie n'est active", () => {
    const { lines, writer, logger } = setup();
    writer.beginTick(1, config({ sinks: [] }));

    logger.error("boom");

    expect(lines).toEqual([]);
  });
});
