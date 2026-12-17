import { expect, test } from "vitest";
import { sheetFor, cutPositions, envelopes, papers, defaults } from "./sheet";
test("same physical labels on every printable sheet and within each envelope", () => {
  expect(Object.keys(envelopes)).toHaveLength(11);
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[]) {
    for (const back of [false, true]) {
      const original = sheetFor({ ...defaults, envelope, back });
      for (const paper of Object.keys(papers) as (keyof typeof papers)[]) {
        const s = sheetFor({ ...defaults, envelope, back, paper, edge: false });
        expect(s.labelWidth).toBe(original.labelWidth);
        expect(s.labelHeight).toBe(original.labelHeight);
        if (back) {
          expect(s.left).toBe(8);
          expect(s.envelopeHeight - s.top - s.labelHeight).toBe(
            s.envelopeWidth > s.envelopeHeight ? 5 : 10,
          );
          expect(s.top).toBeGreaterThan(0);
          expect(s.left + s.labelWidth).toBeLessThan(s.envelopeWidth);
        } else {
          expect([s.labelWidth, s.labelHeight]).toEqual(
            {
              長形3号: [99, 210],
              長形4号: [257 / 3, 182],
              長形40号: [74.25, 210],
              洋形長3号: [210, 99],
              洋形2号: [148, 105],
              洋形4号: [210, 99],
              角形2号: [210, 297],
              角形3号: [182, 257],
              角形A4号: [210, 297],
              角形6号: [148, 210],
              角形8号: [257 / 3, 182],
            }[envelope],
          );
          expect(s.left).toBeGreaterThan(0);
          expect(s.top).toBeGreaterThan(0);
          expect(2 * s.left + s.labelWidth).toBeCloseTo(s.envelopeWidth);
          expect(2 * s.top + s.labelHeight).toBeCloseTo(s.envelopeHeight);
          expect(s.labelWidth).toBeGreaterThanOrEqual(s.contentWidth);
          expect(s.labelHeight).toBeGreaterThanOrEqual(s.contentHeight);
          expect(
            (s.envelopeHeight - s.contentHeight) / 2 >= 30 ||
              (s.envelopeWidth - s.contentWidth) / 2 >= 27,
          ).toBe(true);
        }
      }
    }
  }
});
test("long 3 front and back have different capacities", () => {
  expect(sheetFor(defaults)).toMatchObject({
    labelWidth: 99,
    labelHeight: 210,
    faces: 3,
  });
  expect(sheetFor({ ...defaults, paper: "A3" }).faces).toBe(6);
  expect(sheetFor({ ...defaults, back: true }).faces).toBe(12);
});
test("A4 uses paper corners and cuts only occupied boundaries", () => {
  expect(cutPositions(sheetFor(defaults), 1)).toEqual({
    x: [],
    y: [{ at: 99, from: 0, to: 210 }],
  });
  expect(cutPositions(sheetFor(defaults), 3).y.map((l) => l.at)).toEqual([
    99, 198,
  ]);
  for (const envelope of ["角形2号", "角形A4号"] as const) {
    const a4 = sheetFor({ ...defaults, envelope });
    expect(a4.faces).toBe(1);
    expect(cutPositions(a4, 1)).toEqual({ x: [], y: [] });
  }
});
// CP-SAT optima, ordered A3, A4, A5, B5, edge then inset for each.
const capacity: Record<string, number[]> = {
  "1188x2520": [6, 4, 3, 1, 1, 0, 1, 1],
  "1028x2184": [6, 6, 3, 3, 1, 1, 3, 1],
  "891x2520": [8, 5, 4, 2, 1, 0, 2, 2],
  "1260x1776": [8, 6, 4, 2, 2, 1, 2, 2],
  "2520x3564": [2, 1, 1, 0, 0, 0, 0, 0],
  "2184x3084": [2, 2, 1, 1, 0, 0, 1, 0],
  "1776x2520": [4, 2, 2, 1, 1, 0, 1, 1],
  "540x1080": [27, 24, 12, 12, 6, 4, 10, 7],
  "420x900": [46, 41, 22, 19, 10, 7, 17, 12],
  "420x960": [42, 40, 20, 18, 9, 7, 15, 12],
  "420x1080": [37, 35, 18, 16, 8, 7, 14, 11],
  "360x900": [53, 46, 26, 21, 12, 9, 20, 17],
  "360x1020": [46, 42, 23, 18, 11, 8, 18, 13],
  "840x1200": [16, 16, 8, 6, 4, 2, 5, 4],
  "780x1080": [19, 18, 9, 8, 4, 4, 6, 5],
  "600x960": [29, 28, 14, 12, 6, 5, 11, 9],
  "540x840": [39, 34, 19, 16, 9, 6, 14, 11],
};
test("all 176 layouts reach the maximum with safe boundaries", () => {
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[])
    for (const [i, paper] of (["A3", "A4", "A5", "B5"] as const).entries())
      for (const back of [false, true])
        for (const edge of [true, false]) {
          const s = sheetFor({ ...defaults, envelope, paper, back, edge });
          const key = [s.labelWidth, s.labelHeight]
            .map((v) => Math.round(v * 12))
            .sort((a, b) => a - b)
            .join("x");
          expect(s.faces, [envelope, paper, back, edge].join(" ")).toBe(
            capacity[key][2 * i + Number(!edge)],
          );
          const margin = edge ? 0 : 8,
            eps = 1e-6;
          const overlaps = (a: number, b: number, c: number, d: number) =>
            a < d - eps && b > c + eps;
          const cuts = cutPositions(s, s.faces);
          for (const [index, r] of s.slots.entries()) {
            const { x, y, width: w, height: h, rotated } = r;
            expect([w, h]).toEqual(
              rotated
                ? [s.labelHeight, s.labelWidth]
                : [s.labelWidth, s.labelHeight],
            );
            expect(
              x >= margin - eps &&
                y >= margin - eps &&
                x + w <= s.paperWidth - margin + eps &&
                y + h <= s.paperHeight - margin + eps,
            ).toBe(true);
            expect(
              s.slots
                .slice(0, index)
                .some(
                  (t) =>
                    overlaps(x, x + w, t.x, t.x + t.width) &&
                    overlaps(y, y + h, t.y, t.y + t.height),
                ),
            ).toBe(false);
            expect(
              cuts.x.some(
                (l) =>
                  l.at > x + eps &&
                  l.at < x + w - eps &&
                  overlaps(y, y + h, l.from, l.to),
              ),
            ).toBe(false);
            expect(
              cuts.y.some(
                (l) =>
                  l.at > y + eps &&
                  l.at < y + h - eps &&
                  overlaps(x, x + w, l.from, l.to),
              ),
            ).toBe(false);
          }
        }
});

test("front print areas clear the cancellation zone on all eleven envelopes", () => {
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[]) {
    const s = sheetFor({ ...defaults, envelope });
    const landscape = s.envelopeWidth > s.envelopeHeight;
    const zip = s.postcode!;
    expect(zip.top).toBeGreaterThanOrEqual(5);
    expect(s.labelWidth - zip.right).toBeGreaterThanOrEqual(5);
    expect(zip.right - (8 * s.sizes.zip * 25.4) / 72).toBeGreaterThanOrEqual(5);
    if (landscape)
      expect(s.left + zip.right).toBeLessThanOrEqual(s.envelopeWidth - 70);
    else
      expect(
        s.left + zip.right - (8 * s.sizes.zip * 25.4) / 72,
      ).toBeGreaterThanOrEqual(35);
    expect(s.bodyTop).toBeGreaterThanOrEqual(zip.top + 12);
    expect(s.bodyTop + s.top).toBeGreaterThanOrEqual(landscape ? 35 : 70);
    expect(s.bodyTop + s.contentHeight - 8).toBeLessThanOrEqual(
      s.labelHeight - 5,
    );
    expect(
      sheetFor({ ...defaults, envelope, back: true }).postcode,
    ).toBeUndefined();
  }
});
