import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument } from "pdf-lib";
import { expect, test, vi } from "vitest";
import { empty } from "./csv";
import { defaults, sheetFor, envelopes } from "./sheet";
import { typeset } from "./typeset";

const simple = {
  ...empty(),
  郵便番号: "0123456",
  住所1: "東京都千代田区丸の内一丁目2番3号",
  氏名: "山田 太郎",
};
const corp = {
  ...simple,
  法人名: "株式会社サンプルソリューションズ",
  部署名: "商品企画部",
  役職名: "部長",
  住所2: "サンプルマンション101号室",
};
const examples = {
  simple,
  corp,
  organization: { ...corp, 氏名: "", 役職名: "" },
  english: { ...simple, 住所2: "ABC Tower 12F" },
  long: {
    ...corp,
    住所1: "見本県見本市見本区丸の内中央通り一丁目2番3号",
    住所2: "サンプルタワーウエスト棟12階101号室",
    部署名: "経営企画本部事業推進部",
    役職名: "代表取締役社長",
  },
  kana: {
    ...simple,
    住所2: "コーポ（南館）３－１２－３４",
    氏名: "サンプル 花子",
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
            { ...simple, 住所1: "東京都港区" },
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
            const suffix = back ? "" : row.氏名 ? "様" : "御中";
            expect(compact(lines.join("")), label).toBe(
              compact(
                "０１２－３４５６" +
                  row.住所1 +
                  row.住所2 +
                  row.法人名 +
                  row.部署名 +
                  row.役職名 +
                  row.氏名 +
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
                  lines.some((line) => line.includes(unit)),
                  label + unit,
                ).toBe(true);
            }
            if (suffix) expect(lines.at(-1)?.trim(), label).not.toBe(suffix);
            if (row.氏名) {
              expect(
                lines.some((l) => l.includes(row.氏名)),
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
        { 氏名: "山田一" },
        { 住所2: "緑ビル" },
        { 役職名: "部長" },
        { 法人名: "株式会社緑", 部署名: "営業部" },
        { 法人名: "株式会社緑", 氏名: "" },
      ]) {
        const row = { ...simple, 住所1: "東京都港区", ...extra };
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
          r = point(row.氏名 ? "山" : "株");
        expect(r.center / mm, envelope + JSON.stringify(extra)).toBeCloseTo(
          sheet.labelWidth / 2,
          3,
        );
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
        if (row.住所2) {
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
