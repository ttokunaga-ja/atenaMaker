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
    labelWidth: 99,
    labelHeight: 210,
    faces: 2,
  });
  expect(sheetFor({ ...defaults, paper: "A3" }).faces).toBe(6);
  expect(sheetFor({ ...defaults, back: true }).faces).toBe(12);
});
test("A4 uses paper corners and cuts only occupied boundaries", () => {
  expect(cutPositions(sheetFor(defaults), 1)).toEqual({ x: [99], y: [210] });
  const s = sheetFor({ ...defaults, paper: "A3", envelope: "長形40号" });
  expect([0, 1, 2, 3].map((i) => slotAt(s, i))).toEqual([
    { x: 0, y: 0 },
    { x: 222.75, y: 0 },
    { x: 0, y: 210 },
    { x: 222.75, y: 210 },
  ]);
  expect(cutPositions(s, 4)).toEqual({ x: [74.25, 222.75], y: [210] });
  expect(
    [1, 2, 3, 4].map((n) => {
      const { x, y } = cutPositions(s, n);
      return x.length + y.length;
    }),
  ).toEqual([2, 3, 3, 3]);
  for (const envelope of ["角形2号", "角形A4号"] as const) {
    const a4 = sheetFor({ ...defaults, envelope });
    expect(a4.faces).toBe(1);
    expect(cutPositions(a4, 1)).toEqual({ x: [], y: [] });
  }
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
