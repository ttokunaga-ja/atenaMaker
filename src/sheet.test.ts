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
        if (back) {
          expect(s.left).toBe(8);
          expect(s.envelopeHeight - s.top - s.labelHeight).toBe(
            s.envelopeWidth > s.envelopeHeight ? 5 : 10,
          );
          expect(s.top).toBeGreaterThan(0);
          expect(s.left + s.labelWidth).toBeLessThan(s.envelopeWidth);
        } else {
          expect([s.left, s.top, s.labelWidth, s.labelHeight]).toEqual([
            0,
            0,
            s.envelopeWidth,
            s.envelopeHeight,
          ]);
          expect(
            (s.labelHeight - s.contentHeight) / 2 >= 30 ||
              (s.labelWidth - s.contentWidth) / 2 >= 27,
          ).toBe(true);
        }
        if (!s.faces) {
          expect(
            s.labelWidth + 16 > s.paperWidth ||
              s.labelHeight + 16 > s.paperHeight,
          ).toBe(true);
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
    labelWidth: 120,
    labelHeight: 235,
    faces: 1,
  });
  expect(sheetFor({ ...defaults, paper: "A3" }).faces).toBe(2);
  expect(sheetFor({ ...defaults, back: true }).faces).toBe(12);
});
test("A4 uses paper corners and cuts only occupied boundaries", () => {
  expect(cutPositions(sheetFor(defaults), 1)).toEqual({ x: [120], y: [235] });
  const s = sheetFor({ ...defaults, paper: "A3", envelope: "長形4号" });
  expect([0, 1, 2, 3].map((i) => slotAt(s, i))).toEqual([
    { x: 0, y: 0 },
    { x: 207, y: 0 },
    { x: 0, y: 215 },
    { x: 207, y: 215 },
  ]);
  expect(cutPositions(s, 4)).toEqual({ x: [90, 207], y: [205, 215] });
  expect(
    [1, 2, 3, 4].map((n) => {
      const { x, y } = cutPositions(s, n);
      return x.length + y.length;
    }),
  ).toEqual([2, 3, 4, 4]);
  expect(
    sheetFor({ ...defaults, paper: "A4", envelope: "角形2号" }).faces,
  ).toBe(0);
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
