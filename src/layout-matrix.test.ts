import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument } from "pdf-lib";
import { expect, test, vi } from "vitest";
import { streetAddress, empty, personName } from "./csv";
import { defaults, sheetFor, envelopes } from "./sheet";
import { typeset } from "./typeset";

const simple = {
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
  ...simple,
  法人名: "株式会社サンプルソリューションズ",
  部署名: "商品企画部",
  役職名: "部長",
  "建物名・部屋番号": "サンプルマンション101号室",
};
const examples = {
  simple,
  corp,
  organization: { ...corp, 姓: "", 名: "", 役職名: "" },
  english: { ...simple, "建物名・部屋番号": "ABC Tower 12F" },
  long: {
    ...corp,
    都道府県: "見本県",
    市区町村: "見本市見本区",
    町域: "丸の内中央通り一丁目",
    番地: "2番3号",
    "建物名・部屋番号": "サンプルタワーウエスト棟12階101号室",
    部署名: "経営企画本部事業推進部",
    役職名: "代表取締役社長",
  },
  kana: {
    ...simple,
    "建物名・部屋番号": "コーポ（南館）３－１２－３４",
    姓: "サンプル",
    名: "花子",
  },
};
const compact = (s: string) => s.replace(/\s/g, "");
test.each(["Sans", "Serif"])(
  "Noto %s JP preserves field contents and keeps grouped numbers intact across envelope sizes",
  async (style) => {
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(fontkit);
    const bytes = readFileSync(
      new URL(`../public/fonts/Noto${style}JP-Regular.ttf`, import.meta.url),
    );
    const font = await pdf.embedFont(bytes);
    const face = fontkit.create(bytes);
    const digits = Array.from("０１２３４５６７８９", (ch) =>
      face.glyphForCodePoint(ch.codePointAt(0)!),
    );
    for (const glyph of [...digits, face.glyphForCodePoint(0xff0d)])
      expect(glyph.advanceWidth).toBe(face.unitsPerEm);
    for (const name of Object.keys(envelopes)) {
      for (const back of [true, false])
        for (const vertical of [true, false]) {
          const sheet = sheetFor({
            ...defaults,
            back,
            vertical,
            envelope: name as keyof typeof envelopes,
          });
          const unit = 72 / 25.4;
          const pad = back ? 2 : 4;
          const width = (sheet.contentWidth - 2 * pad) * unit;
          const height = (sheet.contentHeight - 2 * pad) * unit;
          const short = typeset(
            {
              ...simple,
              市区町村: "港区",
              町域: "",
              番地: "",
            },
            font,
            width,
            height,
            vertical,
            back ? 12 : defaults.size,
            back,
            sheet,
          );
          expect(short, [name, back, vertical].join("/")).toBeDefined();
          const page = pdf.addPage([
            sheet.labelWidth * unit,
            sheet.labelHeight * unit,
          ]);
          const spy = vi.spyOn(page, "drawText");
          short!.draw(
            page,
            (sheet.labelWidth * unit - width) / 2,
            -sheet.bodyTop * unit,
          );
          const [number, position] = spy.mock.calls[0];
          expect(number).toBe("０１２－３４５６");
          expect(position!.rotate).toBeUndefined();
          const end =
            position!.x! + font.widthOfTextAtSize(number, position!.size!);
          expect(position!.x!).toBeGreaterThanOrEqual(pad * unit - 0.001);
          expect(end).toBeLessThanOrEqual(
            (sheet.labelWidth - pad) * unit + 0.001,
          );
          if (sheet.postcode)
            expect(end).toBeCloseTo(sheet.postcode.right * unit);
          if (!back) {
            for (const [text, draw] of spy.mock.calls) {
              const x = sheet.left + draw!.x! / unit;
              const end = x + font.widthOfTextAtSize(text, draw!.size!) / unit;
              const top =
                sheet.top -
                (draw!.y! +
                  font.heightAtSize(draw!.size!, { descender: false })) /
                  unit;
              if (top < sheet.cancellation.height - 0.001) {
                if (sheet.envelopeWidth > sheet.envelopeHeight)
                  expect(end, name + text).toBeLessThanOrEqual(
                    sheet.envelopeWidth - sheet.cancellation.width + 0.001,
                  );
                else
                  expect(x, name + text).toBeGreaterThanOrEqual(
                    sheet.cancellation.width - 0.001,
                  );
              }
            }
          }
          spy.mockRestore();
          for (const [key, r] of Object.entries(examples)) {
            const row = r;
            const label = [
              name,
              back ? "裏" : "表",
              vertical ? "縦" : "横",
              key,
            ].join("/");
            const layout = typeset(
              row,
              font,
              width,
              height,
              vertical,
              back ? 12 : defaults.size,
              back,
              sheet,
            );
            // In the short dimension a protected run can legitimately exceed a column.
            if (!layout) {
              expect(name, label).toMatch(/^洋形/);
              expect(vertical, label).toBe(true);
              expect(back || key === "long", label).toBe(true);
              continue;
            }
            if (key === "simple") {
              const zip = layout.metrics[0];
              expect(zip.lines, label).toEqual(["０１２－３４５６"]);
              expect(zip.size, label).toBe(back ? 9.5 : sheet.sizes.zip);
              for (const digit of digits) {
                const height =
                  ((digit.bbox.height / face.unitsPerEm) * zip.size * 25.4) /
                  72;
                expect(height, label).toBeGreaterThanOrEqual(2.4);
                expect(height, label).toBeLessThanOrEqual(6);
                expect(
                  digit.bbox.height / digit.bbox.width,
                  label,
                ).toBeGreaterThanOrEqual(1.2);
              }
            }
            const lines = layout.metrics.flatMap((m) => m.lines);
            const expectedAddress = (text: string) =>
              vertical
                ? text
                    .replace("2番3号", "二番三号")
                    .replace("12階", "一二階")
                    .replace("12F", "一二F")
                    .replace("101号室", "一〇一号室")
                    .replace("３－１２－３４", "三―一二―三四")
                : text;
            const suffix = back ? "" : personName(row) ? "様" : "御中";
            expect(compact(lines.join("")), label).toBe(
              compact(
                "０１２－３４５６" +
                  expectedAddress(streetAddress(row)) +
                  expectedAddress(row["建物名・部屋番号"]) +
                  row.法人名 +
                  row.部署名 +
                  row.役職名 +
                  personName(row) +
                  suffix,
              ),
            );
            for (const unit of [
              "一丁目2番3号",
              "101号室",
              "３－１２－３４",
              "株式会社",
              "12F",
            ]) {
              if (Object.values(row).some((v) => v.includes(unit)))
                expect(
                  lines.some((line) => line.includes(expectedAddress(unit))),
                  label + unit,
                ).toBe(true);
            }
            if (suffix) expect(lines.at(-1)?.trim(), label).not.toBe(suffix);
            if (personName(row)) {
              expect(
                lines.some((l) => l.includes(personName(row, "　"))),
                label,
              ).toBe(true);
            }
          }
        }
    }
  },
);

test.each([
  ["Sans", true],
  ["Sans", false],
  ["Serif", true],
  ["Serif", false],
] as const)(
  "front address and recipient have independent anchors (%s, vertical %s)",
  async (style, vertical) => {
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(fontkit);
    const font = await pdf.embedFont(
      readFileSync(
        new URL(`../public/fonts/Noto${style}JP-Regular.ttf`, import.meta.url),
      ),
    );
    const mm = 72 / 25.4;
    for (const envelope of Object.keys(
      envelopes,
    ) as (keyof typeof envelopes)[]) {
      const sheet = sheetFor({ ...defaults, envelope, vertical });
      const w = sheet.labelWidth * mm,
        h = sheet.labelHeight * mm;
      const width = (sheet.contentWidth - 8) * mm;
      const page = pdf.addPage([w, h]);
      const spy = vi.spyOn(page, "drawText");
      let origin: number[] | undefined;
      for (const extra of [
        {},
        { 姓: "山", 名: "翔" },
        { 姓: "山田", 名: "一" },
        { "建物名・部屋番号": "緑ビル" },
        { 役職名: "部長" },
        { 法人名: "株式会社緑", 部署名: "営業部" },
        { 法人名: "株式会社緑", 姓: "", 名: "" },
      ]) {
        const row = {
          ...simple,
          都道府県: "東京都",
          市区町村: "港区",
          町域: "",
          番地: "",
          ...extra,
        };
        const layout = typeset(
          row,
          font,
          width,
          (sheet.contentHeight - 8) * mm,
          vertical,
          defaults.size,
          false,
          sheet,
        )!;
        spy.mockClear();
        layout.draw(page, (w - width) / 2, -sheet.bodyTop * mm);
        const point = (ch: string) => {
          const [t, o] = spy.mock.calls.find(([text]) => text.includes(ch))!;
          const span = font.widthOfTextAtSize(t, o!.size!);
          return {
            left: o!.x!,
            center: o!.x! + span / 2,
            top: -o!.y! - font.heightAtSize(o!.size!, { descender: false }),
          };
        };
        const a = point("東"),
          r = point(personName(row) ? "山" : "株");
        expect(r.center / mm, envelope + JSON.stringify(extra)).toBeCloseTo(
          sheet.labelWidth / 2,
          3,
        );
        if (row.姓 === "山" && sheet.labelHeight >= 180) {
          const size = layout.metrics.find((m) => m.field === "氏名")!.size;
          expect(size, envelope).toBeGreaterThan(sheet.sizes.name + 3);
          const end = point("様").top + font.heightAtSize(size);
          expect(Math.abs((r.top + end - h) / 2 / mm), envelope).toBeLessThan(
            4,
          );
          if (vertical)
            expect(point("翔").top - r.top).toBeGreaterThan(
              font.heightAtSize(size) + 0.55 * size,
            );
        }
        const start = [(vertical ? a.center : a.left) / mm, a.top / mm];
        if (origin) {
          expect(start[0], envelope).toBeCloseTo(origin[0], 3);
          expect(start[1], envelope).toBeCloseTo(origin[1], 3);
        } else origin = start;
        const expectedInset =
          envelope === "角形3号"
            ? 13
            : ["角形2号", "角形A4号"].includes(envelope)
              ? 14
              : Math.max(10, 15 - sheet.left);
        expect(
          vertical ? sheet.labelWidth - start[0] : start[0],
          envelope,
        ).toBeCloseTo(expectedInset);
        if (row["建物名・部屋番号"]) {
          const building = point("緑");
          expect(building.top).toBeGreaterThan(a.top);
          if (vertical) expect(building.center).toBeLessThan(a.center);
          else expect(building.left).toBeGreaterThan(a.left);
        }
      }
      spy.mockRestore();
    }
  },
);

test("the address starts below the postcode without reserving the stamp height on the right", async () => {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(
    readFileSync(
      new URL("../public/fonts/NotoSansJP-Regular.ttf", import.meta.url),
    ),
  );
  for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[]) {
    const s = sheetFor({ ...defaults, envelope });
    const mm = 72 / 25.4,
      w = (s.contentWidth - 8) * mm,
      h = (s.contentHeight - 8) * mm;
    const page = pdf.addPage([s.labelWidth * mm, s.labelHeight * mm]);
    const spy = vi.spyOn(page, "drawText");
    typeset(
      { ...simple, 市区町村: "港区", 町域: "", 番地: "" },
      font,
      w,
      h,
      true,
      defaults.size,
      false,
      s,
    )!.draw(page, (s.labelWidth * mm - w) / 2, -s.bodyTop * mm);
    const y = (char: string) => {
      const pos = spy.mock.calls.find(([t]) => t === char)![1]!;
      return -pos.y! - font.heightAtSize(pos.size!, { descender: false });
    };
    const top = y("東");
    const gap = top - s.postcode!.top * mm - font.heightAtSize(s.sizes.zip);
    if (s.envelopeWidth < s.envelopeHeight) {
      expect(gap, envelope).toBeCloseTo(s.sizes.address, 1);
      expect(y("山") - top, envelope).toBeGreaterThanOrEqual(
        s.sizes.address * 1.5 - 0.01,
      );
    } else
      expect(top / mm + s.top, envelope).toBeGreaterThanOrEqual(35 - 0.001);
    spy.mockRestore();
  }
});

test.each(["Sans", "Serif"])(
  "long addresses and names keep their boundaries in Noto %s",
  async (style) => {
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(fontkit);
    const font = await pdf.embedFont(
      readFileSync(
        new URL(`../public/fonts/Noto${style}JP-Regular.ttf`, import.meta.url),
      ),
    );
    const mm = 72 / 25.4;
    const base = {
      ...simple,
      都道府県: "東京都",
      市区町村: "千代田区",
      町域: "丸の内",
      番地: "",
      姓: "山田",
      名: "太郎",
    };
    const long = { ...base, 姓: "勅使河原", 名: "太郎一郎" };
    const cases = [
      {
        ...base,
        番地: "10丁目12番30号",
      },
      {
        ...base,
        番地: "12-34-56",
      },
      { ...base, "建物名・部屋番号": "見本マンション12階103号室" },
      long,
      {
        ...long,
        法人名: "株式会社見本商事",
        部署名: "営業企画部",
        役職名: "代表取締役社長",
      },
      { ...long, 名: "太郎一郎次郎三郎" },
    ];
    for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[])
      for (const back of [true, false])
        for (const vertical of [true, false]) {
          const sheet = sheetFor({ ...defaults, envelope, back, vertical });
          const pad = back ? 2 : 4,
            w = (sheet.contentWidth - 2 * pad) * mm,
            h = (sheet.contentHeight - 2 * pad) * mm;
          const page = pdf.addPage([
            sheet.labelWidth * mm,
            sheet.labelHeight * mm,
          ]);
          const spy = vi.spyOn(page, "drawText");
          for (const [i, row] of cases.entries()) {
            const label = [envelope, back, vertical, i].join("/");
            const layout = typeset(
              row,
              font,
              w,
              h,
              vertical,
              back ? 12 : 24,
              back,
              sheet,
            );
            const tooShort =
              back &&
              vertical &&
              (envelope === "洋形2号" ||
                envelope === "洋形4号" ||
                (envelope === "洋形長3号" && i !== 5)) &&
              i !== 3;
            expect(Boolean(layout), label).toBe(!tooShort);
            if (!layout) continue;
            const names = layout.metrics.find((m) => m.field === "氏名")!.lines;
            const suffix = back ? "" : "　様";
            expect(names, label).toEqual(
              names.length === 1
                ? [row.姓 + "　" + row.名 + suffix]
                : [row.姓, row.名 + suffix],
            );
            const token = (
              vertical
                ? ["十丁目一二番三〇号", "一二―三四―五六", "一二階一〇三号室"]
                : ["10丁目12番30号", "12-34-56", "12階103号室"]
            )[i];
            if (token)
              expect(
                layout.metrics.some((m) =>
                  m.lines.some((l) => l.includes(token)),
                ),
                label,
              ).toBe(true);
            spy.mockClear();
            layout.draw(
              page,
              (sheet.labelWidth * mm - w) / 2,
              -sheet.bodyTop * mm,
            );
            for (const [text, o] of spy.mock.calls) {
              const span = font.widthOfTextAtSize(text, o!.size!);
              const min = back ? 2 : 5;
              const left = o!.x! / mm,
                right = left + (o!.rotate ? o!.size! : span) / mm;
              const bottom = (-o!.y! + (o!.rotate ? span : 0)) / mm;
              expect(left, label + text).toBeGreaterThanOrEqual(min - 0.01);
              expect(right, label + text).toBeLessThanOrEqual(
                sheet.labelWidth - min + 0.01,
              );
              expect(bottom, label + text).toBeLessThanOrEqual(
                sheet.labelHeight - min + 0.01,
              );
            }
          }
          spy.mockRestore();
        }
  },
);

test.each(["Sans", "Serif"])(
  "sender postcode leaves visible space above the address in %s",
  async (style) => {
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(fontkit);
    const bytes = readFileSync(
      new URL(`../public/fonts/Noto${style}JP-Regular.ttf`, import.meta.url),
    );
    const font = await pdf.embedFont(bytes),
      face = fontkit.create(bytes),
      mm = 72 / 25.4;
    const page = pdf.addPage();
    const spy = vi.spyOn(page, "drawText");
    for (const envelope of Object.keys(envelopes) as (keyof typeof envelopes)[])
      for (const vertical of [true, false]) {
        const s = sheetFor({ ...defaults, envelope, vertical, back: true });
        const w = (s.contentWidth - 4) * mm,
          h = (s.contentHeight - 4) * mm;
        for (const address of ["東京都", "東京都港区"]) {
          const layout = typeset(
            {
              ...simple,
              都道府県: "東京都",
              市区町村: address.slice(3),
              町域: "",
              番地: "",
            },
            font,
            w,
            h,
            vertical,
            12,
            true,
            s,
          )!;
          spy.mockClear();
          layout.draw(page, 2 * mm, -s.bodyTop * mm);
          const edge = (ch: string, top: boolean) => {
            const [t, o] = spy.mock.calls.find(([text]) => text.includes(ch))!;
            const bounds = Array.from(
              t,
              (c) => face.glyphForCodePoint(c.codePointAt(0)!).bbox,
            );
            const y = top
              ? Math.max(...bounds.map((b) => b.maxY))
              : Math.min(...bounds.map((b) => b.minY));
            return (-o!.y! - (y * o!.size!) / face.unitsPerEm) / mm;
          };
          const gap = edge("東", true) - edge("－", false);
          const tight =
            vertical && s.labelHeight <= 35 && address === "東京都港区";
          expect(gap, envelope + vertical).toBeGreaterThanOrEqual(
            tight ? 2.3 : 3,
          );
          expect(gap, envelope + vertical).toBeLessThanOrEqual(4.1);
        }
      }
    spy.mockRestore();
  },
);
