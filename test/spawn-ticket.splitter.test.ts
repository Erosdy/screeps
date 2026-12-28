import { describe, expect, it } from "vitest";
import { SpawnTicketSplitter } from "../src/ticket/spawn-ticket.splitter";
import { FakeTicketSettingsRepository } from "./fake-ticket-settings.repository";
import { spawnNeed } from "./need.fixture";

describe("SpawnTicketSplitter", () => {
  it("fait un ticket par creep manquant, identifié par la room", () => {
    const tickets = new SpawnTicketSplitter(new FakeTicketSettingsRepository()).split(
      spawnNeed({ roomName: "W1N1", missing: 2 }),
    );

    expect(tickets).toMatchObject([
      { id: "spawn:W1N1:0", type: "spawn", roomName: "W1N1", priority: 4 },
      { id: "spawn:W1N1:1", type: "spawn", roomName: "W1N1", priority: 4 },
    ]);
  });
});
