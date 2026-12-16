import { describe, expect, it } from "vitest";
import { AssignerService } from "../src/assignment/assigner.service";
import { TripService } from "../src/creep/trip.service";
import { SourceService } from "../src/room/source.service";
import { at, creepState } from "./creep-state.fixture";
import { FakeCreepRepository } from "./fake-creep.repository";
import { FakeLogger } from "./fake-logger";

const setup = (): { trip: TripService; repository: FakeCreepRepository; log: FakeLogger } => {
  const repository = new FakeCreepRepository([
    creepState("Bob", at(10, 10), { ticketId: "upgrade:ctrl:0", sourceId: "close" }),
  ]);
  const log = new FakeLogger();
  const sources = new SourceService({ findAll: () => [] }, repository, log);
  const assigner = new AssignerService(repository, { findPosition: () => undefined }, log);
  return { trip: new TripService(repository, sources, assigner, log), repository, log };
};

describe("TripService", () => {
  it("startDelivery passe en working et rend la source", () => {
    const { trip, repository, log } = setup();

    trip.startDelivery("Bob", "upgrade:ctrl:0");

    expect(repository.working.get("Bob")).toBe(true);
    expect(repository.sources.get("Bob")).toBeUndefined();
    expect(repository.tickets.get("Bob")).toBe("upgrade:ctrl:0");
    expect(log.events).toEqual([
      {
        level: "debug",
        event: "trip.delivery_started",
        fields: { creep: "Bob", ticketId: "upgrade:ctrl:0" },
      },
    ]);
  });

  it("finishTrip repasse à faux et libère le ticket", () => {
    const { trip, repository, log } = setup();

    trip.finishTrip("Bob", "upgrade:ctrl:0");

    expect(repository.working.get("Bob")).toBe(false);
    expect(repository.tickets.get("Bob")).toBeUndefined();
    expect(log.events.map((event) => event.event)).toEqual(["ticket.released"]);
  });

  it("finishTrip sans ticket (disparu en route) ne libère rien", () => {
    const { trip, repository, log } = setup();

    trip.finishTrip("Bob", undefined);

    expect(repository.working.get("Bob")).toBe(false);
    expect(log.events).toEqual([]);
  });
});
