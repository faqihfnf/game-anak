import { describe, expect, it } from "vitest";
import { activeProfile, createState, parseState, withLevelDone, withoutProgress, withSettings } from "./state";

const fresh = () => createState(() => "p1");

describe("saved state", () => {
  it("starts with one default profile", () => {
    expect(fresh()).toEqual({
      version: 1,
      activeProfileId: "p1",
      profiles: [{ id: "p1", nickname: "Anak", avatar: "cat", done: [] }],
      settings: { sound: true, guide: true },
    });
  });

  it("survives a round trip", () => {
    const state = withSettings(withLevelDone(fresh(), "order-3"), { sound: false });
    expect(parseState(JSON.stringify(state))).toEqual(state);
  });

  it("returns null for data it cannot read", () => {
    for (const json of [null, "", "{", "[]", "1", '{"version":2}', '{"version":1,"profiles":[]}']) {
      expect(parseState(json), String(json)).toBeNull();
    }
  });

  it("repairs a damaged part without dropping progress", () => {
    const json = JSON.stringify({ version: 1, activeProfileId: "gone", profiles: [{ id: "a", done: ["x", 3, "x"] }, null] });
    expect(parseState(json)).toEqual({
      version: 1,
      activeProfileId: "a",
      profiles: [{ id: "a", nickname: "Anak", avatar: "cat", done: ["x"] }],
      settings: { sound: true, guide: true },
    });
  });

  it("records a level once, for the active profile only", () => {
    const two = { ...fresh(), profiles: [...fresh().profiles, { id: "p2", nickname: "B", avatar: "cat", done: [] }] };
    const once = withLevelDone(two, "order-3");
    expect(withLevelDone(once, "order-3")).toBe(once);
    expect(once.profiles.map((profile) => profile.done)).toEqual([["order-3"], []]);
  });

  it("clears progress but keeps the profile and settings", () => {
    const cleared = withoutProgress(withSettings(withLevelDone(fresh(), "order-3"), { guide: false }));
    expect(activeProfile(cleared)).toEqual({ id: "p1", nickname: "Anak", avatar: "cat", done: [] });
    expect(cleared.settings.guide).toBe(false);
  });
});
