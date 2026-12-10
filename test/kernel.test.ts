import { describe, expect, it } from "vitest";
import { Kernel } from "../src/kernel/kernel";
import type { Phase } from "../src/kernel/phase";

const phase = (name: string, run: () => void): Phase => ({ name, run });

describe("Kernel", () => {
  it("exécute les phases dans l'ordre", () => {
    const calls: string[] = [];
    const kernel = new Kernel(
      [phase("a", () => calls.push("a")), phase("b", () => calls.push("b"))],
      () => undefined,
    );

    kernel.tick();

    expect(calls).toEqual(["a", "b"]);
  });

  it("continue après une phase qui plante et journalise l'erreur", () => {
    const calls: string[] = [];
    const logs: string[] = [];
    const kernel = new Kernel(
      [
        phase("boom", () => {
          throw new Error("kaboom");
        }),
        phase("after", () => calls.push("after")),
      ],
      (message) => logs.push(message),
    );

    kernel.tick();

    expect(calls).toEqual(["after"]);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain('"boom"');
    expect(logs[0]).toContain("kaboom");
  });
});
