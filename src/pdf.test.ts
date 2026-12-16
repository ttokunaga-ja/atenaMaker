import { readFile } from "node:fs/promises";
import { PDFDocument, PDFPage } from "pdf-lib";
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
const settings = {
  paper: "A4",
  vertical: false,
  faces: 8,
  lines: true,
  font: "sans",
  size: 16,
} as const;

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

test.each([
  ["A3", 297, 420],
  ["A4", 210, 297],
  ["A5", 148, 210],
  ["B5", 182, 257],
] as const)("uses actual %s dimensions on every page", async (paper, w, h) => {
  localFonts();
  const bytes = await generate(Array(9).fill(row), {
    ...settings,
    paper,
    vertical: true,
  });
  const pages = (await PDFDocument.load(bytes)).getPages();
  expect(pages).toHaveLength(2);
  for (const page of pages) {
    expect((page.getWidth() * 25.4) / 72).toBeCloseTo(w);
    expect((page.getHeight() * 25.4) / 72).toBeCloseTo(h);
  }
});
test("vertical text flows down and left with horizontal zip and rotated long vowel", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawText");
  try {
    await generate([{ ...row, 住所1: "東京都", 住所2: "メゾーン" }], {
      ...settings,
      vertical: true,
    });
    const calls = spy.mock.calls;
    expect(calls[0][0]).toBe("〒012-3456");
    const at = (s: string) => calls.find(([text]) => text === s)![1]!;
    expect(at("東").x).toBeCloseTo(at("京").x!);
    expect(at("東").y).toBeGreaterThan(at("京").y!);
    expect(at("メ").x).toBeLessThan(at("東").x!);
    expect(at("山").x).toBeLessThan(at("メ").x!);
    expect(at("ー").rotate).toMatchObject({ angle: -90 });
    expect(at("様").y).toBeLessThan(at("郎").y!);
  } finally {
    spy.mockRestore();
  }
});

test("keeps a short department and its honorific together on A5", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawText");
  try {
    await generate(
      [
        {
          ...row,
          住所1: "見本県見本市二丁目3番4号",
          住所2: "",
          法人名: "株式会社サンプル",
          部署名: "営業部",
          氏名: "",
        },
      ],
      { ...settings, paper: "A5", vertical: true },
    );
    const xs = spy.mock.calls
      .filter(([c]) => "営業部御中".includes(c))
      .map(([, pos]) => pos!.x);
    expect(xs).toHaveLength(5);
    expect(new Set(xs).size).toBe(1);
  } finally {
    spy.mockRestore();
  }
});
