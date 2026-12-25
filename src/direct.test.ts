import { readFile } from "node:fs/promises";
import { PDFDocument, PDFPage } from "pdf-lib";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { empty } from "./csv";
import { generate } from "./pdf";
import { defaults, envelopes, sheetFor, type Settings } from "./sheet";

const mm = 72 / 25.4;
const row = {
  ...empty(),
  郵便番号: "0123456",
  都道府県: "東京都",
  市区町村: "千代田区",
  町域: "丸の内一丁目",
  番地: "2番3号",
  姓: "山田",
  名: "太郎",
};
const corp = {
  ...row,
  "建物名・部屋番号": "サンプルビル101",
  法人名: "株式会社サンプル商事",
  部署名: "営業部",
  役職名: "部長",
};
const direct: Settings = { ...defaults, direct: true, frame: false };
const names = Object.keys(envelopes) as Settings["envelope"][];

beforeEach(() =>
  vi.stubGlobal(
    "fetch",
    async (path: string) =>
      new Response(
        new Uint8Array(
          await readFile(new URL(`../public${path}`, import.meta.url)),
        ),
      ),
  ),
);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function draw(settings: Settings, rows = [row]) {
  const text = vi.spyOn(PDFPage.prototype, "drawText");
  const line = vi.spyOn(PDFPage.prototype, "drawLine");
  const matrix = vi.spyOn(PDFPage.prototype, "pushOperators");
  const result = await generate(rows, settings);
  const pages = (await PDFDocument.load(result.bytes))
    .getPages()
    .map((p) => [p.getWidth() / mm, p.getHeight() / mm]);
  const transforms = matrix.mock.calls
    .flat()
    .map(String)
    .filter((op) => op.endsWith(" cm"))
    .map((op) => op.split(" ").slice(0, 6).map(Number));
  const calls = text.mock.calls.map(([t, o]) => ({ t, ...o! }));
  const lines = line.mock.calls.length;
  vi.restoreAllMocks();
  return { ...result, pages, transforms, calls, lines };
}

test("each address becomes one page with the envelope's own size and no cut lines", async () => {
  for (const envelope of names) {
    const [w, h] = envelopes[envelope];
    for (const back of [false, true]) {
      const out = await draw(
        { ...direct, envelope, back, vertical: !back, size: back ? 12 : 24 },
        [row, corp],
      );
      expect(out.pages).toEqual([
        [expect.closeTo(w), expect.closeTo(h)],
        [expect.closeTo(w), expect.closeTo(h)],
      ]);
      expect(out.lines).toBe(0);
    }
  }
}, 60000);

test("rotation is chosen by the user and never applies to labels", () => {
  expect(sheetFor(direct).rotate).toBe(false);
  expect(sheetFor({ ...direct, rotate: true }).rotate).toBe(true);
  expect(sheetFor({ ...defaults, rotate: true }).rotate).toBe(false);
});

test("paper settings do not affect direct printing", () => {
  expect(
    sheetFor({ ...direct, envelope: "角形2号", paper: "A5", edge: false }),
  ).toMatchObject({ faces: 1, paperWidth: 240, paperHeight: 332 });
});

test("front text stays 8 mm inside every envelope, with and without a frame", async () => {
  for (const envelope of names)
    for (const vertical of [true, false])
      for (const frame of [true, false]) {
        const { calls, sheet } = await draw(
          { ...direct, envelope, vertical, frame },
          [row, corp],
        );
        for (const { t, x, y, size, font, rotate } of calls) {
          const label = [envelope, vertical, frame, t].join(" ");
          const width = font!.widthOfTextAtSize(t, size!);
          const turned = !!rotate;
          const left = x! / mm;
          const right = (x! + (turned ? size! : width)) / mm;
          expect(left, label).toBeGreaterThanOrEqual(8 - 0.01);
          expect(right, label).toBeLessThanOrEqual(
            sheet.envelopeWidth - 8 + 0.01,
          );
          const bottom = (turned ? y! - width : y!) / mm;
          expect(bottom, label).toBeGreaterThanOrEqual(
            8 - sheet.envelopeHeight - 0.01,
          );
        }
      }
}, 120000);

test.each([
  [
    "長形3号",
    [120, 235],
    [0, 7, 14, 21.6, 28.4, 35.2, 42],
    47.7,
    5.7,
    8,
    12,
    8,
  ],
  [
    "洋形2号",
    [114, 162],
    [0, 7, 14, 21.6, 28.4, 35.2, 42],
    47.7,
    5.7,
    8,
    12,
    8,
  ],
  ["角形2号", [240, 332], [0, 12, 24, 37, 49, 61, 73], 83, 10, 13.5, 18, 18],
] as const)(
  "%s centers one digit in each printed postcode box",
  async (envelope, page, starts, total, width, height, top, right) => {
    for (const font of ["sans", "serif"] as const) {
      const out = await draw({ ...direct, envelope, frame: true, font });
      expect(out.pages[0]).toEqual(page.map((v) => expect.closeTo(v)));
      const digits = out.calls.slice(0, 7);
      expect(digits.map((d) => d.t).join("")).toBe("0123456");
      expect(out.calls.some((c) => c.t.includes("－"))).toBe(false);
      digits.forEach((d, i) => {
        const center =
          (d.x! + d.font!.widthOfTextAtSize(d.t, d.size!) / 2) / mm;
        expect(center).toBeCloseTo(
          page[0] - right - total + starts[i] + width / 2,
        );
        // Noto digits are about 0.74 em tall and sit on the baseline.
        const middle = (-d.y! - 0.37 * d.size!) / mm;
        expect(Math.abs(middle - (top + height / 2))).toBeLessThan(0.3);
      });
      const body = out.calls.slice(7).map((c) => (-c.y! - c.size!) / mm);
      expect(Math.min(...body)).toBeGreaterThan(top + height);
    }
  },
);

test("digits fit the printed postcode boxes unless the user turns them off", () => {
  expect(sheetFor({ ...defaults, direct: true }).postcode?.frame).toBeDefined();
  expect(sheetFor(direct).postcode?.frame).toBeUndefined();
});

test("the frame setting is ignored for pasted labels", () => {
  for (const envelope of names)
    for (const back of [false, true])
      expect(sheetFor({ ...defaults, envelope, back, frame: true })).toEqual(
        sheetFor({ ...defaults, envelope, back }),
      );
});

test("a framed western envelope is held upright on both sides", () => {
  for (const back of [false, true])
    expect(
      sheetFor({ ...direct, envelope: "洋形4号", frame: true, back }),
    ).toMatchObject({ envelopeWidth: 105, envelopeHeight: 235 });
});

test("offsets follow the upright envelope and rotation turns the whole page", async () => {
  const plain = await draw(direct);
  const moved = await draw({ ...direct, offsetX: 2, offsetY: 3 });
  const [a] = plain.transforms,
    [b] = moved.transforms;
  expect((b[4] - a[4]) / mm).toBeCloseTo(2);
  expect((b[5] - a[5]) / mm).toBeCloseTo(-3);
  const turned = await draw({
    ...direct,
    offsetX: 2,
    offsetY: 3,
    rotate: true,
  });
  expect(turned.pages).toEqual(moved.pages);
  expect(turned.transforms).toEqual([
    [-1, 0, 0, -1, expect.closeTo(120 * mm), expect.closeTo(235 * mm)],
    b,
  ]);
  const label = await draw({
    ...defaults,
    offsetX: 2,
    offsetY: 3,
    rotate: true,
  });
  expect(label.transforms).toEqual((await draw(defaults)).transforms);
});
