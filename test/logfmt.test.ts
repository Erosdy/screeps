import { describe, expect, it } from "vitest";
import { formatLogfmt } from "../src/log/logfmt";

describe("formatLogfmt", () => {
  it("écrit les paires dans l'ordre et omet les valeurs undefined", () => {
    expect(
      formatLogfmt({ t: 12, lvl: "info", evt: "creep.purged", creep: "Bob", room: undefined, ok: true }),
    ).toBe("t=12 lvl=info evt=creep.purged creep=Bob ok=true");
  });

  it("met entre guillemets et échappe ce qui casserait la ligne", () => {
    expect(formatLogfmt({ err: 'a "b" c', stack: "l1\nl2", empty: "", eq: "a=b" })).toBe(
      String.raw`err="a \"b\" c" stack="l1\nl2" empty="" eq="a=b"`,
    );
  });
});
