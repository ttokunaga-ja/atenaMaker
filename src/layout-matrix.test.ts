import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument } from "pdf-lib";
import { expect, test } from "vitest";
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
    const font = await pdf.embedFont(
      readFileSync(
        new URL(`../public/fonts/Noto${style}JP-Regular.ttf`, import.meta.url),
      ),
    );
    for (const [name, [, , fw, fh, bw, bh]] of Object.entries(envelopes)) {
      for (const back of [true, false])
        for (const vertical of [true, false]) {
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
              ((back ? bw - 4 : fw - 8) * 72) / 25.4,
              ((back ? bh - 4 : fh - 8) * 72) / 25.4,
              vertical,
              back ? 12 : 20,
              back,
              sheetFor({
                ...defaults,
                back,
                envelope: name as keyof typeof envelopes,
              }).textScale,
            );
            // In the short dimension a protected run can legitimately exceed a column.
            if (!layout) {
              expect(name, label).toMatch(/^洋形/);
              expect(vertical, label).toBe(true);
              expect(back || key === "long", label).toBe(true);
              continue;
            }
            const lines = layout.metrics.flatMap((m) => m.lines);
            const suffix = back ? "" : row.氏名 ? "様" : "御中";
            expect(compact(lines.join("")), label).toBe(
              compact(
                "〒012-3456" +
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
