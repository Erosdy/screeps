import { describe, expect, it } from "vitest";
import { SpawnTicketSplitter } from "../src/ticket/spawn-ticket.splitter";

describe("SpawnTicketSplitter", () => {
  it("fait un ticket par creep manquant, identifié par la room", () => {
    const tickets = new SpawnTicketSplitter().split({ type: "spawn", roomName: "W1N1", missing: 2 });

    expect(tickets).toEqual([
      { id: "spawn:W1N1:0", type: "spawn", roomName: "W1N1", priority: 4 },
      { id: "spawn:W1N1:1", type: "spawn", roomName: "W1N1", priority: 4 },
    ]);
  });
});
