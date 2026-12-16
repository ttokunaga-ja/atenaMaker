import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  suggestPostalCodes,
  findAddresses,
  type PostalDictionary,
} from "./postal";

const dictionary = JSON.parse(
  readFileSync(new URL("../public/postal.json", import.meta.url), "utf8"),
) as PostalDictionary;

describe("Japan Post address dictionary", () => {
  it("includes nationwide data and a publication date", () => {
    expect(dictionary.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Object.keys(dictionary.addresses).length).toBeGreaterThan(110_000);
    expect(
      new Set(
        Object.values(dictionary.addresses)
          .flat()
          .map(([prefecture]) => prefecture),
      ).size,
    ).toBe(47);
  });

  it("preserves leading zeros, preserves multiple towns, and handles unknown zip codes", () => {
    expect(findAddresses(dictionary, "0600000")).toContainEqual([
      "北海道",
      "札幌市中央区",
      "",
    ]);
    expect(findAddresses(dictionary, "4520962").length).toBeGreaterThan(1);
    expect(findAddresses(dictionary, "0000000")).toEqual([]);
  });
});

it("returns the first five matching codes including leading zeros, only for partial input", () => {
  expect(
    suggestPostalCodes(dictionary, "00100").map((item) => item.code),
  ).toEqual(["0010000", "0010010", "0010011", "0010012", "0010013"]);
  for (const prefix of ["", "a", "1000001", "000000"])
    expect(suggestPostalCodes(dictionary, prefix)).toEqual([]);
});
