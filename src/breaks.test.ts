import type { PDFFont } from "pdf-lib";
import { expect, test } from "vitest";
import { empty } from "./csv";
import { typeset } from "./typeset";

const font = {
  heightAtSize: (size: number) => size,
  widthOfTextAtSize: (text: string, size: number) => [...text].length * size,
} as PDFFont;

test("breaks a long address before the floor and room, keeping them together", () => {
  const layout = typeset(
    {
      ...empty(),
      郵便番号: "1000001",
      "建物名・部屋番号": "サンプルイーストタワー12階1234号室",
      姓: "山田",
      名: "太郎",
    },
    font,
    126,
    160,
    false,
    20,
  );
  expect(
    layout?.metrics.find((field) => field.field === "建物名・部屋番号")?.lines,
  ).toEqual(["サンプルイーストタワー", "12階1234号室"]);
});

test.each([
  ["株式会社先端技術研究開発部門", /^株式会社先端/u],
  ["先端技術研究開発部門株式会社", /部門株式会社/u],
])("keeps the corporate designation attached in %s", (法人名, attached) => {
  const layout = typeset(
    { ...empty(), 郵便番号: "1000001", 法人名, 姓: "山田", 名: "太郎" },
    font,
    111,
    160,
    false,
    20,
  );
  const lines = layout?.metrics.find(
    (field) => field.field === "法人名",
  )?.lines;
  expect(lines?.length).toBeGreaterThan(1);
  expect(lines?.some((line) => attached.test(line))).toBe(true);
});

test("keeps a parenthesized corporate abbreviation whole", () => {
  const layout = typeset(
    {
      ...empty(),
      郵便番号: "1000001",
      法人名: "先端技術研究（研究開発センター）東日本支社",
      姓: "山田",
      名: "太郎",
    },
    font,
    121,
    180,
    false,
    20,
  );
  expect(
    layout?.metrics.find((field) => field.field === "法人名")?.lines,
  ).toContain("（研究開発センター）");
});
