import { describe, expect, it } from "vitest";
import type { FillNeed } from "../src/need/need";
import { FillTicketSplitter } from "../src/ticket/fill-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";
import { fillNeed } from "./need.fixture";

const spawnId = "spawn1" as Id<StructureSpawn>; // id factice : cast sans risque dans un test

const fill = (missing: number): FillNeed => fillNeed({ targetId: spawnId, missing });
const ids = (missing: number): string[] =>
  new FillTicketSplitter(new FakeTicketSettingsRepository()).split(fill(missing)).map((ticket) => ticket.id);

describe("FillTicketSplitter", () => {
  it("découpe en tickets de 50 énergie, arrondi au supérieur", () => {
    const tickets = new FillTicketSplitter(new FakeTicketSettingsRepository()).split(fill(120));

    expect(tickets.map((ticket) => ticket.id)).toEqual(["fill:spawn1:0", "fill:spawn1:1", "fill:spawn1:2"]);
    expect(tickets[0]).toMatchObject({
      id: "fill:spawn1:0",
      type: "fill",
      targetId: spawnId,
      priority: 3,
      roomName: "W1N1",
    });
  });

  it("donne un seul ticket à une extension qui manque de 50", () => {
    expect(ids(50)).toEqual(["fill:spawn1:0"]);
  });

  it("garde les mêmes ids d'un tick à l'autre, et retire les plus grands index quand le besoin diminue", () => {
    expect(ids(100)).toEqual(["fill:spawn1:0", "fill:spawn1:1"]);
    expect(ids(50)).toEqual(["fill:spawn1:0"]);
  });
});
