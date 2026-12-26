import { afterEach, describe, expect, it, vi } from "vitest";
import { RoomRepositoryImpl } from "../src/room/room.repository.impl";

describe("RoomRepositoryImpl.findOwnedNames", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("ne garde que les rooms dont le controller est à nous", () => {
    vi.stubGlobal("Game", {
      rooms: {
        W1N1: { name: "W1N1", controller: { my: true } },
        W2N1: { name: "W2N1", controller: { my: false } },
        W3N1: { name: "W3N1", controller: undefined },
      },
    });

    expect(new RoomRepositoryImpl().findOwnedNames()).toEqual(["W1N1"]);
  });
});
