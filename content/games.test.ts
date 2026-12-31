import { describe, expect, it } from "vitest";
import { GAMES, findGame } from "./games";

describe("games content", () => {
  it("lists seven games with six levels each", () => {
    expect(GAMES).toHaveLength(7);
    for (const game of GAMES) expect(game.levels, game.id).toHaveLength(6);
  });

  it("gives every level a unique id", () => {
    const ids = GAMES.flatMap((game) => game.levels.map((level) => level.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("offers enough values to fill every match row", () => {
    for (const level of GAMES.flatMap((game) => game.levels)) {
      if (level.engine === "match") expect(level.values.length, level.id).toBeGreaterThanOrEqual(level.rows);
    }
  });

  it("builds hijaiyah from the shared engines only", () => {
    const engines = new Set(findGame("hijaiyah")?.levels.map((level) => level.engine));
    expect([...engines].sort()).toEqual(["listen-pick", "match"]);
  });

  it("returns undefined for an unknown game", () => {
    expect(findGame("nope")).toBeUndefined();
  });
});
