import { expect, test } from "vitest";
import { sheetFor, envelopes, papers, defaults } from "./sheet";
test("same physical labels on every printable sheet and within each envelope", () => {
  expect(Object.keys(envelopes)).toHaveLength(11);
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[]) {
    for (const back of [false, true]) {
      const original = sheetFor({ ...defaults, envelope, back });
      for (const paper of Object.keys(papers) as (keyof typeof papers)[]) {
        const s = sheetFor({ ...defaults, envelope, back, paper });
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
  expect(sheetFor({ ...defaults, paper: "A3" }).faces).toBe(6);
  expect(sheetFor({ ...defaults, back: true }).faces).toBe(12);
});
