import { expect, test } from "vitest";
import {
  sheetFor,
  slotAt,
  cutPositions,
  envelopes,
  papers,
  defaults,
} from "./sheet";
test("same physical labels on every printable sheet and within each envelope", () => {
  expect(Object.keys(envelopes)).toHaveLength(11);
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[]) {
    for (const back of [false, true]) {
      const original = sheetFor({ ...defaults, envelope, back });
      for (const paper of Object.keys(papers) as (keyof typeof papers)[]) {
        const s = sheetFor({ ...defaults, envelope, back, paper, edge: false });
        expect(s.labelWidth).toBe(original.labelWidth);
        expect(s.labelHeight).toBe(original.labelHeight);
        expect(
          Math.min(
            s.left,
            s.top,
            s.envelopeWidth - s.left - s.labelWidth,
            s.envelopeHeight - s.top - s.labelHeight,
          ),
        ).toBeGreaterThanOrEqual(5);
        if (!back) expect(s.top >= 30 || s.left >= 27).toBe(true);
        if (!s.faces) {
          expect(paper).toBe("A5");
          expect(envelope).toBe("角形2号");
          continue;
        }
        expect(s.originX).toBeGreaterThanOrEqual(8);
        expect(s.originY).toBeGreaterThanOrEqual(8);
        expect(s.originX + s.columns * s.labelWidth).toBeLessThanOrEqual(
          s.paperWidth - 8,
        );
        expect(s.originY + s.rows * s.labelHeight).toBeLessThanOrEqual(
          s.paperHeight - 8,
        );
      }
    }
  }
});
test("long 3 front and back have different capacities", () => {
  expect(sheetFor(defaults)).toMatchObject({
    labelWidth: 90,
    labelHeight: 140,
    faces: 4,
  });
  expect(sheetFor({ ...defaults, paper: "A3" }).faces).toBe(9);
  expect(sheetFor({ ...defaults, back: true }).faces).toBe(12);
});
test("A4 uses paper corners and cuts only occupied boundaries", () => {
  const s = sheetFor(defaults);
  expect([0, 1, 2, 3].map((i) => slotAt(s, i))).toEqual([
    { x: 0, y: 0 },
    { x: 120, y: 0 },
    { x: 0, y: 157 },
    { x: 120, y: 157 },
  ]);
  expect(cutPositions(s, 4)).toEqual({ x: [90, 120], y: [140, 157] });
  expect(
    [1, 2, 3, 4].map((n) => {
      const { x, y } = cutPositions(s, n);
      return x.length + y.length;
    }),
  ).toEqual([2, 3, 4, 4]);
  expect(
    sheetFor({ ...defaults, paper: "A5", envelope: "角形2号" }).faces,
  ).toBe(1);
});
test("all layouts stay on paper without overlap or cutting through labels", () => {
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[])
    for (const paper of Object.keys(papers) as (keyof typeof papers)[])
      for (const back of [false, true])
        for (const edge of [false, true]) {
          const s = sheetFor({ ...defaults, envelope, paper, back, edge });
          const cuts = cutPositions(s, s.faces);
          const seen = new Set<string>();
          for (let i = 0; i < s.faces; i++) {
            const { x, y } = slotAt(s, i);
            seen.add([x, y].join());
            expect(
              x >= 0 &&
                y >= 0 &&
                x + s.labelWidth <= s.paperWidth &&
                y + s.labelHeight <= s.paperHeight,
            ).toBe(true);
            expect(
              cuts.x.some((a) => a > x && a < x + s.labelWidth) ||
                cuts.y.some((a) => a > y && a < y + s.labelHeight),
            ).toBe(false);
          }
          expect(seen.size).toBe(s.faces);
        }
});
