import { afterEach, describe, expect, it, vi } from "vitest";
import { ControllerRepositoryImpl } from "../src/room/controller.repository.impl";

describe("ControllerRepositoryImpl.findOwned", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("ne garde que les controllers possédés", () => {
    vi.stubGlobal("Game", {
      rooms: {
        W1N1: { name: "W1N1", controller: { id: "ctrl1", my: true, ticksToDowngrade: 5000 } },
        W2N1: { name: "W2N1", controller: { id: "ctrl2", my: false } },
        W3N1: { name: "W3N1", controller: undefined },
      },
    });

    expect(new ControllerRepositoryImpl({ findOwnedNames: () => ["W1N1"] }).findOwned()).toEqual([
      { id: "ctrl1", roomName: "W1N1", ticksToDowngrade: 5000 },
    ]);
  });
});
