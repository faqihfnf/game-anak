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
  isUntouched,
  type SavedState,
} from "./state";

const NOW = 1_000_000;
const fresh = () => createState(() => "p1");
const names = (state: SavedState) => state.profiles.map(({ done }) => Object.keys(done));

describe("saved state", () => {
  it("starts with one default profile", () => {
    expect(fresh()).toEqual({
      version: 2,
      activeProfileId: "p1",
      profiles: [{ id: "p1", nickname: "Anak", avatar: "cat", updatedAt: 0, resetAt: 0, done: {} }],
      removed: [],
      settings: { sound: true, guide: true },
    });
  });

  it("survives a round trip", () => {
    const state = withSettings(withLevelDone(fresh(), "order-3", NOW), { sound: false });
    expect(parseState(JSON.stringify(state), NOW + 5)).toEqual(state);
  });

  it("returns null for data it cannot read", () => {
    for (const json of [null, "", "{", "[]", "1", '{"version":3,"profiles":[{"id":"a"}]}', '{"version":2}', '{"version":1,"profiles":[]}']) {
      expect(parseState(json, NOW), String(json)).toBeNull();
    }
  });

  it("repairs a damaged part without dropping progress", () => {
    const json = JSON.stringify({ version: 1, activeProfileId: "gone", profiles: [{ id: "a", done: ["x", 3, "x"] }, null] });
    expect(parseState(json, NOW)).toEqual({
      version: 2,
      activeProfileId: "a",
      profiles: [{ id: "a", nickname: "Anak", avatar: "cat", updatedAt: 0, resetAt: 0, done: { x: NOW } }],
      removed: [],
      settings: { sound: true, guide: true },
    });
  });

  it("upgrades version 1 without losing a level or a name", () => {
    const old = {
      version: 1,
      activeProfileId: "b",
      profiles: [
        { id: "a", nickname: "Anak", avatar: "cat", done: [] },
        { id: "b", nickname: "Rara", avatar: "frog", done: ["order-3", "dots-house"] },
      ],
      settings: { sound: false, guide: true },
    };
    const state = parseState(JSON.stringify(old), NOW)!;
    expect(state).toMatchObject({ version: 2, activeProfileId: "b", settings: { sound: false, guide: true } });
    expect(state.profiles[1]).toEqual({
      id: "b",
      nickname: "Rara",
      avatar: "frog",
      updatedAt: NOW,
      resetAt: 0,
      done: { "order-3": NOW, "dots-house": NOW },
    });
    expect(state.profiles.map(isUntouched)).toEqual([true, false]);
  });

  it("records a level for the active profile only, and moves its time when played again", () => {
    const two = withProfile(fresh(), { id: "p2", nickname: "B", avatar: "cat" }, NOW);
    const once = withLevelDone(two, "order-3", NOW);
    expect(once.profiles.map((profile) => profile.done)).toEqual([{ "order-3": NOW }, {}]);
    expect(withLevelDone(once, "order-3", NOW + 9).profiles[0]!.done).toEqual({ "order-3": NOW + 9 });
  });

  it("clears progress but keeps the profile and settings", () => {
    const cleared = withoutProgress(withSettings(withLevelDone(fresh(), "order-3", NOW), { guide: false }), NOW + 5);
    expect(activeProfile(cleared)).toMatchObject({ id: "p1", nickname: "Anak", avatar: "cat", resetAt: NOW + 5, done: {} });
    expect(cleared.settings.guide).toBe(false);
  });

  it("keeps clearing and finishing in order when the clock runs behind", () => {
    const cleared = withoutProgress(withLevelDone(fresh(), "order-3", NOW), NOW - 500);
    expect(activeProfile(cleared).resetAt).toBe(NOW + 1);
    const again = withLevelDone(cleared, "order-3", NOW - 400);
    expect(activeProfile(again).done["order-3"]).toBeGreaterThanOrEqual(NOW + 1);
  });
});

describe("profiles", () => {
  const two = () => withProfile(fresh(), { id: "p2", nickname: "Adik", avatar: "frog" }, NOW);

  it("adds a child with its own empty progress", () => {
    const state = withLevelDone(withActiveProfile(two(), "p2"), "order-3", NOW);
    expect(names(state)).toEqual([[], ["order-3"]]);
  });

  it("changes a name or avatar without touching progress", () => {
    const state = withProfileChange(withLevelDone(two(), "order-3", NOW), "p1", { nickname: "Kakak", avatar: "bear" }, NOW);
    expect(state.profiles[0]).toMatchObject({ nickname: "Kakak", avatar: "bear", updatedAt: NOW, done: { "order-3": NOW } });
  });

  it("moves to another child when the active one is removed", () => {
    const state = withoutProfile(withActiveProfile(two(), "p2"), "p2");
    expect(state).toMatchObject({ activeProfileId: "p1", profiles: [{ id: "p1" }], removed: ["p2"] });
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
    for (let i = 0; i < 10; i++) state = withProfile(state, { id: `x${i}`, nickname: "x", avatar: "cat" }, NOW);
    expect(state.profiles).toHaveLength(MAX_PROFILES);
  });

  it("cleans typed names", () => {
    expect(cleanNickname("  Kak   Rara ", "Anak")).toBe("Kak Rara");
    expect(cleanNickname("   ", "Anak")).toBe("Anak");
    expect(cleanNickname("Abcdefghijklmnop", "Anak")).toBe("Abcdefghijkl");
  });
});
