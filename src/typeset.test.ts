import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument } from "pdf-lib";
import { beforeAll, expect, test, vi } from "vitest";
import { streetAddress, empty } from "./csv";
import { typeset } from "./typeset";
import { envelopes } from "./sheet";

let pdf: PDFDocument;
let font: Awaited<ReturnType<PDFDocument["embedFont"]>>;
const pt = (mm: number) => (mm * 72) / 25.4;
const sample = {
  ...empty(),
  郵便番号: "012-3456",
  都道府県: "東京都",
  市区町村: "千代田区",
  町域: "丸の内一丁目",
  番地: "12-34-56",
  "建物名・部屋番号": "丸の内センタービルディング 12階 1234号室",
  法人名: "株式会社丸の内テクノロジー",
  部署名: "研究開発部",
  役職名: "代表取締役",
  姓: "山田",
  名: "太郎",
};

beforeAll(async () => {
  pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  font = await pdf.embedFont(
    readFileSync(
      new URL("../public/fonts/NotoSansJP-Regular.ttf", import.meta.url),
    ),
  );
});

test.each([false, true])(
  "uses semantic boundaries and field-specific sizes (vertical %s)",
  (vertical) => {
    const result = typeset(
      sample,
      font,
      pt(66),
      pt(vertical ? 90 : 55),
      vertical,
      20,
    );
    expect(result).toBeDefined();
    const metrics = result!.metrics;
    expect(metrics.find((m) => m.field === "郵便番号")?.lines).toEqual([
      "０１２－３４５６",
    ]);
    expect(
      metrics
        .find((m) => m.field === "住所")
        ?.lines.some((line) =>
          line.includes(vertical ? "一二―三四―五六" : "12-34-56"),
        ),
    ).toBe(true);
    expect(
      metrics.find((m) => m.field.includes("氏名"))?.lines.at(-1),
    ).toContain("太郎");
    expect(metrics.find((m) => m.field === "役職名")?.size).toBe(12);
    expect(metrics.flatMap((m) => m.lines)).not.toContain("様");
    result!.draw(
      pdf.addPage([pt(70), pt(vertical ? 94 : 59)]),
      pt(2),
      pt(vertical ? 92 : 57),
    );
  },
);

test.each([
  [71, 26, false],
  [31, 71, true],
] as const)("fits a small sender label", (width, height, vertical) => {
  const result = typeset(
    sample,
    font,
    pt(width),
    pt(height),
    vertical,
    12,
    true,
  );
  expect(result).toBeDefined();
  expect(result!.metrics.flatMap((m) => m.lines).join("")).not.toContain("様");
  result!.draw(
    pdf.addPage([pt(width + 4), pt(height + 4)]),
    pt(2),
    pt(height + 2),
  );
});

test("expands a short name and explicitly rejects text that cannot fit", () => {
  const row = {
    ...empty(),
    郵便番号: sample.郵便番号,
    都道府県: "東京都",
    市区町村: "",
    町域: "",
    番地: "",
    姓: "山田",
    名: "太郎",
  };
  expect(
    typeset(row, font, 240, 160, false, 20)?.metrics.find(
      (m) => m.field === "氏名",
    )?.size,
  ).toBeGreaterThan(20);
  expect(
    typeset(
      {
        ...row,
        都道府県: "",
        市区町村: "",
        町域: "",
        番地: "東京都".repeat(300),
      },
      font,
      140,
      80,
      false,
      20,
    ),
  ).toBeUndefined();
});

test("keeps the zip horizontal and draws vertical numbers and punctuation in reading order", () => {
  const row = {
    ...empty(),
    郵便番号: sample.郵便番号,
    都道府県: "東京都",
    市区町村: "",
    町域: "丸の内",
    番地: "12-34",
    "建物名・部屋番号": "センター（本館）、別棟",
    姓: "山田",
    名: "太郎",
  };
  const result = typeset(row, font, pt(80), pt(100), true, 20);
  expect(result).toBeDefined();
  const page = pdf.addPage([pt(84), pt(104)]);
  const draw = vi.spyOn(page, "drawText");
  result!.draw(page, pt(2), pt(102));
  const [zip, ...body] = draw.mock.calls;
  expect(zip[0]).toBe("０１２－３４５６");
  expect(zip[1]?.rotate).toBeUndefined();
  expect(body.map(([text]) => text).join("")).toContain("一二―三四");
  expect(body.find(([text]) => text === "ー")?.[1]?.rotate).toMatchObject({
    angle: -90,
  });
  expect(body.find(([text]) => text === "（")?.[1]?.rotate).toMatchObject({
    angle: -90,
  });
  expect(body.find(([text]) => text === "東")?.[1]?.x).toBeGreaterThan(
    body.find(([text]) => text === "山")?.[1]?.x ?? Infinity,
  );
  expect(body.find(([text]) => text === "東")?.[1]?.y).toBeGreaterThan(
    body.find(([text]) => text === "京")?.[1]?.y ?? Infinity,
  );
});

test("keeps a mixed street number together and puts a department before its unnamed role", () => {
  const row = {
    ...sample,
    都道府県: "東京都",
    市区町村: "千代田区",
    町域: "丸の内一丁目",
    番地: "2番3号",
    姓: "",
    名: "",
  };
  const result = typeset(row, font, pt(45), pt(90), false, 20);
  expect(
    result?.metrics
      .find((field) => field.field === "住所")
      ?.lines.some((line) => line.includes("一丁目2番3号")),
  ).toBe(true);
  const page = pdf.addPage([pt(49), pt(94)]);
  const draw = vi.spyOn(page, "drawText");
  result?.draw(page, pt(2), pt(92));
  const role = draw.mock.calls.findIndex(([text]) =>
    text.includes("代表取締役"),
  );
  expect(role).toBeGreaterThan(0);
  expect(
    draw.mock.calls
      .slice(role - 1, role + 1)
      .map(([text]) => text)
      .join(""),
  ).toMatch(/発部　代表取締役/u);
});

test("lays out 100 distinct labels in one batch", () => {
  const plans = Array.from({ length: 100 }, (_, index) =>
    typeset(
      {
        ...sample,
        番地: `${index + 1}番3号`,
      },
      font,
      pt(86),
      pt(136),
      true,
      20,
    ),
  );
  expect(plans.every(Boolean)).toBe(true);
});

test("a short name starts lower than the vertical address, with no isolated honorific", () => {
  const plan = typeset(
    {
      ...empty(),
      姓: "山田",
      名: "太郎",
      都道府県: "東京都",
      市区町村: "千代田区",
      町域: "丸の内",
      番地: "",
      郵便番号: "1000001",
    },
    font,
    pt(82),
    pt(132),
    true,
    20,
  )!;
  const page = pdf.addPage([pt(90), pt(140)]);
  const spy = vi.spyOn(page, "drawText");
  plan.draw(page, pt(4), pt(136));
  const at = (s: string) => spy.mock.calls.find(([c]) => c === s)![1]!;
  expect(at("山").y).toBeLessThan(at("東").y! - pt(6));
  expect(at("様").x).toBeCloseTo(at("山").x!);
});

test("every envelope supports a standard address on either side in both directions", () => {
  for (const [name, [, , fw, fh, bw, bh]] of Object.entries(envelopes)) {
    for (const back of [false, true])
      for (const vertical of [false, true]) {
        const width = pt(back ? bw - 4 : fw - 8),
          height = pt(back ? bh - 4 : fh - 8);
        const row = {
          ...empty(),
          姓: "山田",
          名: "太郎",
          郵便番号: "1000001",
          都道府県: "東京都",
          市区町村: "千代田区",
          町域: "丸の内",
          番地: "1-2-3",
          "建物名・部屋番号": "見本ビル101",
        };
        const description = [name, back, vertical].join("/");
        const layout = typeset(
          row,
          font,
          width,
          height,
          vertical,
          back ? 12 : 20,
          back,
        );
        expect(layout, description).toBeDefined();
        const page = pdf.addPage([width, height]);
        const spy = vi.spyOn(page, "drawText");
        layout!.draw(page, 0, height);
        for (const [text, opts] of spy.mock.calls) {
          const msg = description + text;
          const w = font.widthOfTextAtSize(text, opts!.size!);
          expect(opts!.x, msg).toBeGreaterThanOrEqual(-0.001);
          expect(opts!.x! + (opts!.rotate ? 0 : w), msg).toBeLessThanOrEqual(
            width + 0.001,
          );
          expect(opts!.y! - (opts!.rotate ? w : 0), msg).toBeGreaterThanOrEqual(
            -0.001,
          );
          expect(opts!.y, msg).toBeLessThanOrEqual(height + 0.001);
        }
      }
  }
});

test.each([
  ["営業企画部", "部署名"],
  ["", "法人名"],
])(
  "moves a long title to %s to keep a short name whole",
  (department, host) => {
    const r = {
      ...sample,
      都道府県: "東京都",
      市区町村: "千代田区",
      町域: "",
      番地: "1-2-3",
      "建物名・部屋番号": "",
      法人名: "見本商事",
      部署名: department,
      役職名: "代表取締役社長",
    };
    const plan = typeset(r, font, pt(62), pt(112), false, 20)!;
    const page = pdf.addPage([pt(70), pt(120)]);
    const draw = vi.spyOn(page, "drawText");
    plan.draw(page, pt(4), pt(116));
    const calls = draw.mock.calls;
    const title = calls.filter(([t]) => t.includes(r.役職名));
    expect(title).toHaveLength(1);
    const group = calls.find(([t]) =>
      t.includes(host === "部署名" ? "企画部" : "商事"),
    )!;
    expect(title[0][1]!.y).toBeCloseTo(group[1]!.y!);
    expect(plan.metrics.find((m) => m.field === "氏名")?.lines).toEqual([
      "山田　太郎　様",
    ]);
  },
);
test("preserves the name when a short vertical column fits it without the job title", () => {
  const r = {
    ...sample,
    都道府県: "東京都",
    市区町村: "千代田区",
    町域: "",
    番地: "1-2-3",
    "建物名・部屋番号": "",
    部署名: "営業部",
    役職名: "部長",
  };
  const plan = typeset(r, font, pt(112), pt(57), true, 20)!;
  expect(plan.metrics.find((m) => m.field === "氏名")?.lines).toEqual([
    "山田　太郎　様",
  ]);
  const page = pdf.addPage([pt(120), pt(65)]);
  const draw = vi.spyOn(page, "drawText");
  plan.draw(page, pt(4), pt(61));
  const at = (s: string) => draw.mock.calls.find(([text]) => text === s)![1]!;
  const center = (s: string) => at(s).x! + at(s).size! / 2;
  expect(center("長")).toBeCloseTo(center("営"));
  expect(at("山").x).toBeCloseTo(at("様").x!);
});

test("converts only vertical address numbers and leaves the original row intact", () => {
  const r = {
    ...sample,
    都道府県: "東京都",
    市区町村: "港区",
    町域: "",
    番地: "10丁目12-30",
    "建物名・部屋番号": "第2ビル103号室",
    法人名: "株式会社ABC123",
  };
  for (const vertical of [true, false]) {
    const metrics = typeset(r, font, pt(160), pt(190), vertical, 24)!.metrics;
    const text = (key: string) =>
      metrics.find((m) => m.field === key)!.lines.join("");
    expect(text("住所")).toBe(
      vertical ? "東京都港区十丁目一二―三〇" : streetAddress(r),
    );
    expect(text("建物名・部屋番号")).toBe(
      vertical ? "第二ビル一〇三号室" : r["建物名・部屋番号"],
    );
    expect(text("法人名")).toContain("ABC123");
  }
  expect(streetAddress(r)).toContain("10丁目");
});
