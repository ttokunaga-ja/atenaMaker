import { readFile } from "node:fs/promises";
import { PDFDocument, PDFPage } from "pdf-lib";
import { afterEach, expect, test, vi } from "vitest";
import { streetAddress, type Row } from "./csv";
import { generate } from "./pdf";
import { defaults, sheetFor } from "./sheet";

const row: Row = {
  郵便番号: "0123456",
  都道府県: "東京都",
  市区町村: "千代田区",
  町域: "丸の内一丁目",
  番地: "",
  "建物名・部屋番号": "建物101",
  法人名: "",
  部署名: "",
  役職名: "",
  姓: "山田",
  名: "太郎",
  敬称: "",
};
const settings = {
  ...defaults,
  paper: "A4",
  vertical: false,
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

test("embeds Japanese text on 34 A4 pages for 100 long 3 front labels", async () => {
  localFonts();
  const { bytes } = await generate(
    Array.from({ length: 100 }, () => row),
    settings,
  );
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(34);
  expect(pdf.getPage(0).getWidth()).toBeCloseTo((210 * 72) / 25.4);
  expect(pdf.getPage(0).getHeight()).toBeCloseTo((297 * 72) / 25.4);
  expect(new TextDecoder().decode(bytes)).toContain("/FontFile");
});

test("rejects an unsupported character with the label number", async () => {
  localFonts();
  await expect(
    generate([row, { ...row, 姓: "\u{10FFFF}" }], settings),
  ).rejects.toThrow(/2.*文字/);
});

test("rejects a label that cannot fit even after wrapping and reducing the font size", async () => {
  localFonts();
  await expect(
    generate(
      [
        {
          ...row,
          都道府県: "",
          市区町村: "",
          町域: "",
          番地: "長".repeat(5000),
        },
      ],
      {
        ...settings,
        envelope: "長形4号",
        font: "serif",
      },
    ),
  ).rejects.toThrow(/1.*収まりません/);
});

test.each([
  ["A3", 297, 420],
  ["A4", 210, 297],
  ["A5", 148, 210],
  ["B5", 182, 257],
] as const)("uses actual %s dimensions on every page", async (paper, w, h) => {
  localFonts();
  const { bytes } = await generate(Array(9).fill(row), {
    ...settings,
    paper,
    envelope: "長形4号",
    vertical: true,
  });
  const pages = (await PDFDocument.load(bytes)).getPages();
  expect(pages).toHaveLength(
    Math.ceil(9 / sheetFor({ ...settings, paper, envelope: "長形4号" }).faces),
  );
  for (const page of pages) {
    expect((page.getWidth() * 25.4) / 72).toBeCloseTo(w);
    expect((page.getHeight() * 25.4) / 72).toBeCloseTo(h);
  }
});
test("vertical text flows down and left with horizontal zip and rotated long vowel", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawText");
  try {
    await generate(
      [
        {
          ...row,
          都道府県: "東京都",
          市区町村: "",
          町域: "",
          番地: "",
          "建物名・部屋番号": "メゾーン",
        },
      ],
      {
        ...settings,
        vertical: true,
      },
    );
    const calls = spy.mock.calls;
    expect(calls[0][0]).toBe("０１２－３４５６");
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
          都道府県: "見本県",
          市区町村: "見本市",
          町域: "二丁目",
          番地: "3番4号",
          "建物名・部屋番号": "",
          法人名: "株式会社サンプル",
          部署名: "営業部",
          姓: "",
          名: "",
        },
      ],
      { ...settings, paper: "A5", envelope: "長形4号", vertical: true },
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

test("never isolates the job title or splits a street number or room number", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawText");
  try {
    await generate(
      [
        {
          ...row,
          都道府県: "見本県",
          市区町村: "見本市見本区",
          町域: "丸の内中央通り一丁目",
          番地: "2番3号",
          "建物名・部屋番号": "サンプルタワーウエスト101号室",
          法人名: "株式会社サンプルソリューションズ",
          部署名: "営業企画部",
          役職名: "部長",
        },
      ],
      settings,
    );
    const lines = spy.mock.calls.map(([text]) => text);
    const role = spy.mock.calls.find(([text]) => text.trim() === "部長")!;
    const person = spy.mock.calls.find(([text]) =>
      text.includes("山田　太郎"),
    )!;
    expect(role[1]!.y).toBeCloseTo(person[1]!.y!);
    expect(role[1]!.x).toBeLessThan(person[1]!.x!);
    expect(lines.some((line) => line.includes("一丁目2番3号"))).toBe(true);
    expect(lines.some((line) => line.includes("101号室"))).toBe(true);
    expect(
      lines.some((line) => line.replace(/\s/g, "").includes("山田太郎様")),
    ).toBe(true);
  } finally {
    spy.mockRestore();
  }
});
test("a physically impossible sheet is rejected without scaling", async () => {
  await expect(
    generate([row], {
      ...settings,
      edge: false,
      paper: "A5",
      envelope: "角形2号",
    }),
  ).rejects.toThrow(/用紙をA3に変更/);
});
test("front and back use independent sizes and honorifics", async () => {
  localFonts();
  const front = await generate([row], defaults);
  const back = await generate([row], {
    ...defaults,
    back: true,
    size: 12,
  });
  const name = (out: typeof front) =>
    out.labels[0].find((m) => m.lines.join("").includes("山田"))!;
  expect(name(front).size).toBeGreaterThan(name(back).size);
  expect(name(front).lines.join("")).toContain("様");
  expect(name(back).lines.join("")).not.toContain("様");
});
test("corner guides stop at occupied slots on last page", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawLine");
  try {
    await generate(Array(7).fill(row), {
      ...settings,
      paper: "A3",
      envelope: "長形4号",
    });
    expect(spy.mock.calls).toHaveLength(7);
    const last = spy.mock.calls
      .slice(-2)
      .map(([line]) =>
        [line.start.x, line.start.y].map((a) => (a * 25.4) / 72),
      );
    expect(last).toEqual([
      [expect.closeTo(257 / 3, 6), expect.closeTo(420, 6)],
      [0, expect.closeTo(238, 6)],
    ]);
  } finally {
    spy.mockRestore();
  }
});

test("kaku 2 uses A4 without any trimming or scaling", async () => {
  localFonts();
  const spy = vi.spyOn(PDFPage.prototype, "drawLine");
  try {
    const { bytes, sheet } = await generate([row], {
      ...defaults,
      envelope: "角形2号",
    });
    expect(sheet).toMatchObject({
      left: 15,
      top: 17.5,
      labelWidth: 210,
      labelHeight: 297,
    });
    const [page] = (await PDFDocument.load(bytes)).getPages();
    expect((page.getWidth() * 25.4) / 72).toBeCloseTo(210);
    expect((page.getHeight() * 25.4) / 72).toBeCloseTo(297);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

test.each([true, false])(
  "large envelopes scale text and anchor the postcode independently (vertical %s)",
  async (vertical) => {
    localFonts();
    const spy = vi.spyOn(PDFPage.prototype, "drawText");
    try {
      const { labels } = await generate(
        [
          row,
          {
            ...row,
            都道府県: "",
            市区町村: "",
            町域: "",
            番地: streetAddress(row).repeat(3),
            法人名: "株式会社東京商事",
            部署名: "営業部",
          },
        ],
        { ...defaults, envelope: "角形2号", vertical },
      );
      expect(labels[0].find((m) => m.field === "氏名")!.size).toBeGreaterThan(
        30,
      );
      expect(labels[0].find((m) => m.field === "住所")!.size).toBeGreaterThan(
        20,
      );
      const calls = spy.mock.calls.filter(([t]) => t === "０１２－３４５６");
      expect(calls).toHaveLength(2);
      for (const [text, o] of calls) {
        const size = o!.size!,
          font = o!.font!;
        expect(size).toBeGreaterThan(16);
        expect(
          ((o!.x! + font.widthOfTextAtSize(text, size)) * 25.4) / 72,
        ).toBeCloseTo(205);
        expect(
          ((-o!.y! - font.heightAtSize(size, { descender: false })) * 25.4) /
            72,
        ).toBeCloseTo(5);
      }
    } finally {
      spy.mockRestore();
    }
  },
);
