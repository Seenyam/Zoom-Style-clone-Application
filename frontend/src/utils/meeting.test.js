import { describe, expect, it } from "vitest";
import { formatRoomId, initials } from "./meeting.js";

describe("meeting utilities", () => {
  it("formats room IDs into readable groups", () => {
    expect(formatRoomId("abcd1234efgh")).toBe("ABCD-1234-EFGH");
  });

  it("builds initials from a display name", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("")).toBe("U");
  });
});
