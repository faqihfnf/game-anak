import { describe, expect, it } from "vitest";
import { GAMES } from "./games";
import { itemVoice } from "./items";
import { sentence } from "./speech";
import type { Item } from "./types";

const number = (value: string) => ({ item: { kind: "number", value } satisfies Item });

describe("sentence", () => {
  it("ends the first half before the hint", () => {
    expect(sentence([{ phrase: "that-is" }, number("5"), { phrase: "find-number" }, number("3")])).toBe(
      "Itu lima. Cari angka tiga",
    );
  });

  it("separates a list of items with commas", () => {
    expect(sentence([number("1"), number("2"), number("3")])).toBe("satu, dua, tiga");
  });

  it("says a finished picture", () => {
    expect(sentence([number("5"), { picture: "house" }])).toBe("lima. Rumah!");
  });
});

describe("item voices", () => {
  it("covers every value used by a level", () => {
    for (const level of GAMES.flatMap((game) => game.levels)) {
      const items: Item[] =
        level.engine === "match"
          ? level.values.flatMap((value) => [{ kind: level.left, value }, { kind: level.right, value }])
          : level.engine === "listen-pick"
            ? level.values.map((value) => ({ kind: level.kind, value }))
            : level.engine === "trace"
              ? level.glyphs.map((value) => ({ kind: /\d/.test(value) ? "number" : "upper", value }))
              : [];
      for (const item of items) expect(itemVoice(item).text, `${level.id} ${item.value}`).not.toBe("");
    }
  });

  it("never lets a device voice read hijaiyah", () => {
    expect(itemVoice({ kind: "hijaiyah", value: "ح" })).toEqual({ clip: "ar/hha", text: "hha", allowDeviceVoice: false });
  });
});
