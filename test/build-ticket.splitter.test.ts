import { describe, expect, it } from "vitest";
import type { BuildNeed } from "../src/need/need";
import { BuildTicketSplitter } from "../src/ticket/build-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";

// id factice : cast sans risque dans un test
const need = (missing: number): BuildNeed => ({
  type: "build",
  targetId: "site" as Id<ConstructionSite>,
  roomName: "W1N1",
  missing,
});

describe("BuildTicketSplitter", () => {
  it("fait un ticket par tranche de 50 énergie restante", () => {
    const tickets = new BuildTicketSplitter(new FakeTicketSettingsRepository()).split(need(60));

    expect(tickets.map((ticket) => ticket.id)).toEqual(["build:site:0", "build:site:1"]);
    expect(tickets[0]?.priority).toBe(2);
  });

  it("plafonne à 3 creeps par chantier", () => {
    expect(new BuildTicketSplitter(new FakeTicketSettingsRepository()).split(need(3000))).toHaveLength(3);
  });
});
