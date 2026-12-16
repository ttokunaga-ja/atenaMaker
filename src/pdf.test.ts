import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { afterEach, expect, test, vi } from "vitest";
import type { Row } from "./csv";
import { generate } from "./pdf";

const row: Row = {
  種別: "",
  郵便番号: "0123456",
  住所1: "東京都千代田区丸の内一丁目",
  住所2: "建物101",
  法人名: "",
  部署名: "",
  役職名: "",
  氏名: "山田太郎",
  敬称: "",
};
const settings = { faces: 8, lines: true, font: "sans", size: 16 } as const;

afterEach(() => vi.unstubAllGlobals());

function localFonts() {
  vi.stubGlobal("fetch", async (path: string) => {
    const bytes = await readFile(new URL(`../public${path}`, import.meta.url));
    return new Response(new Uint8Array(bytes));
  });
}

test("embeds Japanese text on 13 A4 pages for 100 labels at 8 per page", async () => {
  localFonts();
  const bytes = await generate(
    Array.from({ length: 100 }, () => row),
    settings,
  );
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(13);
  expect(pdf.getPage(0).getWidth()).toBeCloseTo((210 * 72) / 25.4);
  expect(pdf.getPage(0).getHeight()).toBeCloseTo((297 * 72) / 25.4);
  expect(new TextDecoder().decode(bytes)).toContain("/FontFile");
});

test("rejects an unsupported character with the label number", async () => {
  localFonts();
  await expect(
    generate([row, { ...row, 氏名: "\u{10FFFF}" }], settings),
  ).rejects.toThrow(/2.*文字/);
});

test("rejects a label that cannot fit even after wrapping and reducing the font size", async () => {
  localFonts();
  await expect(
    generate([{ ...row, 住所1: "長".repeat(5000) }], {
      ...settings,
      faces: 20,
      font: "serif",
    }),
  ).rejects.toThrow(/1.*収まりません/);
});
