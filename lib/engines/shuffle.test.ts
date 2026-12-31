import { describe, expect, it } from "vitest";
import { shuffle, shuffleAway } from "./shuffle";

describe("shuffle", () => {
  it("keeps every value", () => {
    expect(shuffle([1, 2, 3, 4], () => 0).sort()).toEqual([1, 2, 3, 4]);
  });

  it("does not touch the input", () => {
    const input = [1, 2, 3];
    shuffle(input, () => 0);
    expect(input).toEqual([1, 2, 3]);
  });
});

describe("shuffleAway", () => {
  it("never returns the answer, even when the random source would", () => {
    const keepsOrder = () => 0.999;
    expect(shuffle([1, 2, 3], keepsOrder)).toEqual([1, 2, 3]);
    expect(shuffleAway([1, 2, 3], keepsOrder)).toEqual([2, 3, 1]);
  });

  it("never returns the answer over many random draws", () => {
    for (let i = 0; i < 500; i++) expect(shuffleAway([1, 2, 3], Math.random)).not.toEqual([1, 2, 3]);
  });
});
