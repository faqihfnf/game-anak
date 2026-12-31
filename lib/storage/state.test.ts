import { describe, expect, it } from "vitest";
import {
  activeProfile,
  cleanNickname,
  createState,
  MAX_PROFILES,
  parseState,
  withActiveProfile,
  withLevelDone,
  withoutProfile,
  withoutProgress,
  withProfile,
  withProfileChange,
  withSettings,
} from "./state";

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

describe("profiles", () => {
  const two = () => withProfile(fresh(), { id: "p2", nickname: "Adik", avatar: "frog" });

  it("adds a child with its own empty progress", () => {
    const state = withLevelDone(withActiveProfile(two(), "p2"), "order-3");
    expect(state.profiles.map(({ id, done }) => [id, done])).toEqual([["p1", []], ["p2", ["order-3"]]]);
  });

  it("changes a name or avatar without touching progress", () => {
    const state = withProfileChange(withLevelDone(two(), "order-3"), "p1", { nickname: "Kakak", avatar: "bear" });
    expect(state.profiles[0]).toEqual({ id: "p1", nickname: "Kakak", avatar: "bear", done: ["order-3"] });
  });

  it("moves to another child when the active one is removed", () => {
    const state = withoutProfile(withActiveProfile(two(), "p2"), "p2");
    expect(state).toMatchObject({ activeProfileId: "p1", profiles: [{ id: "p1" }] });
  });

  it("keeps the last child", () => {
    expect(withoutProfile(fresh(), "p1")).toEqual(fresh());
  });

  it("ignores an unknown child", () => {
    expect(withActiveProfile(two(), "nope").activeProfileId).toBe("p1");
    expect(withoutProfile(two(), "nope").profiles).toHaveLength(2);
  });

  it("stops at the limit", () => {
    let state = fresh();
    for (let i = 0; i < 10; i++) state = withProfile(state, { id: `x${i}`, nickname: "x", avatar: "cat" });
    expect(state.profiles).toHaveLength(MAX_PROFILES);
  });

  it("cleans typed names", () => {
    expect(cleanNickname("  Kak   Rara ", "Anak")).toBe("Kak Rara");
    expect(cleanNickname("   ", "Anak")).toBe("Anak");
    expect(cleanNickname("Abcdefghijklmnop", "Anak")).toBe("Abcdefghijkl");
  });
});
