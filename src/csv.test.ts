import { expect, it } from "vitest";
import {
  readCsv,
  encode,
  errors,
  honorific,
  empty,
  normalizeZip,
  normalizeAddress,
  lineOf,
} from "./csv";
const read = (s: string) => readCsv(new File([s], "test.csv"));
it("reads minimal reordered input, skips blank rows and preserves zeros", async () => {
  const rows = await read(
    '姓,都道府県,市区町村,郵便番号\n\n山田,北海道,"北,町",０１２-３４５６',
  );
  expect(rows).toHaveLength(1);
  expect(rows[0].郵便番号).toBe("0123456");
  expect(errors(rows[0])).toEqual([]);
  expect(honorific(rows[0])).toBe("様");
  expect(encode(rows).startsWith("\ufeff郵便番号")).toBe(true);
  expect(encode(rows)).toContain("\r\n");
  expect(await read(encode(rows))).toEqual(rows);
});
it("distinguishes organizations and senders", () => {
  const r = { ...empty(), 法人名: "会社" };
  expect(honorific(r)).toBe("御中");
  expect(honorific({ ...r, 法人名: "会社御中" })).toBe("");
  expect(errors(empty()).length).toBeGreaterThanOrEqual(3);
});
it("rejects structural mistakes", async () => {
  for (const s of [
    "都道府県,市区町村,姓\n町,人",
    "郵便番号,姓,都道府県,市区町村,姓\n1,a,b,c,d",
    "郵便番号,姓,都道府県,市区町村\n1,a,b,c,d",
  ])
    await expect(read(s)).rejects.toThrow();
});

it("reads Shift_JIS without corrupting leading zeroes", async () => {
  const rows = await readCsv(
    new File(
      [
        new Uint8Array([
          144, 169, 44, 147, 115, 147, 185, 149, 123, 140, 167, 44, 142, 115,
          139, 230, 146, 172, 145, 186, 44, 151, 88, 149, 214, 148, 212, 141,
          134, 13, 10, 140, 169, 150, 123, 44, 150, 107, 138, 67, 147, 185, 44,
          142, 68, 150, 121, 142, 115, 44, 48, 54, 48, 48, 48, 48, 48,
        ]),
      ],
      "test.csv",
    ),
  );
  expect(rows[0]).toMatchObject({
    姓: "見本",
    都道府県: "北海道",
    市区町村: "札幌市",
    郵便番号: "0600000",
  });
});

it("keeps the physical line numbers after blank records and quoted CRLF", async () => {
  const rows = await read(
    '郵便番号,都道府県,市区町村,法人名,部署名\r\n,,,\r\n0123456,北海道,北町,"会社 ""北""","複数\r\n行"\r\n,,,\r\n0600000,北海道,南町,会社南,',
  );
  expect(rows.map(lineOf)).toEqual([3, 6]);
  expect(rows.map((row) => row.法人名)).toEqual(['会社 "北"', "会社南"]);
  expect(rows[0]).toMatchObject({ 郵便番号: "0123456" });
  expect(errors(rows[0])).toEqual([
    "先頭の = + @ - や改行・制御文字は使えません",
  ]);
  expect(errors(rows[1])).toEqual([]);
});

it("reports the physical line of a short record after a multiline record", async () => {
  await expect(
    read(
      '郵便番号,都道府県,市区町村,姓,部署名\n0123456,北海道,北町,山田,"複数\n行"\n\n0600000,北海道,南町,佐藤',
    ),
  ).rejects.toThrow("5行目の列数が合いません");
});

it("rejects an unclosed quote and a file with no address records", async () => {
  await expect(
    read('郵便番号,都道府県,市区町村,姓\n0123456,"北町,山田'),
  ).rejects.toThrow("CSVの引用符を確認してください");
  await expect(read("郵便番号,都道府県,市区町村,姓\n, ,")).rejects.toThrow(
    "住所データがありません",
  );
});

it("round-trips UTF-8 BOM and CSV punctuation across all standard columns", async () => {
  const record = {
    郵便番号: "012-3456",
    都道府県: "北海道",
    市区町村: "見本市",
    町域: "北町",
    番地: "1-2",
    "建物名・部屋番号": 'ビル "北", 101',
    法人名: "株式会社見本",
    部署名: "総務部",
    役職名: "部長",
    姓: "山田",
    名: "花子",
    敬称: "先生",
  };
  const exported = encode([record]);
  expect(exported).toBe(
    '\ufeff郵便番号,都道府県,市区町村,町域,番地,建物名・部屋番号,法人名,部署名,役職名,姓,名,敬称\r\n0123456,北海道,見本市,北町,1-2,"ビル ""北"", 101",株式会社見本,総務部,部長,山田,花子,先生',
  );
  expect(await read(exported)).toEqual([{ ...record, 郵便番号: "0123456" }]);
  expect(record.郵便番号).toBe("012-3456");
});

it("rejects invalid bytes in both supported input encodings", async () => {
  await expect(
    readCsv(new File([new Uint8Array([0x82])], "test.csv")),
  ).rejects.toThrow("UTF-8 または Shift_JIS で保存してください");
});

it("reports the missing required values", async () => {
  const [row] = await read(
    "郵便番号,都道府県,市区町村,姓,部署名\n１２３-４５６,,,,営業部",
  );
  expect(errors(row)).toEqual([
    "郵便番号は7桁で入力してください",
    "都道府県と市区町村を入力してください。",
    "姓または法人名が必要です",
  ]);
});

const organization = {
  ...empty(),
  郵便番号: "012-3456",
  都道府県: "北海道",
  市区町村: "北町",
  法人名: "株式会社見本",
};

it.each([
  ["法人宛", {}, "御中"],
  ["部署宛", { 部署名: "総務部" }, "御中"],
  ["法人担当者宛", { 部署名: "総務部", 姓: "山田" }, "様"],
  ["敬称指定", { 姓: "山田", 敬称: "殿" }, "殿"],
  ["敬称付きの部署宛", { 部署名: "総務部御中" }, ""],
  ["敬称付きの個人宛", { 姓: "山田先生", 敬称: "様" }, ""],
])("%sの敬称を決める", (_kind, changes, expected) => {
  const row = { ...organization, ...changes };
  expect(errors(row)).toEqual([]);
  expect(honorific(row)).toBe(expected);
});

it.each([
  { 敬称: "御中" },
  { 法人名: "株式会社見本御中" },
  { 部署名: "総務部御中" },
])("個人宛に御中を使うと行エラーになる (%j)", (changes) => {
  expect(errors({ ...organization, 姓: "山田", ...changes })).toEqual([
    "個人宛に御中は使えません",
  ]);
});

it("rejects unsupported columns", async () => {
  await expect(
    read("備考,郵便番号,都道府県,市区町村,姓\nメモ,1000001,東京都,港区,山田"),
  ).rejects.toThrow("未対応の列");
});

it("keeps invalid zip characters for validation and preserves long vowels in addresses", () => {
  expect(normalizeZip(" 〒０１２　ー ３４５６")).toBe("0123456");
  expect(normalizeZip("０１２-３４５６７")).toBe("01234567");
  expect(normalizeZip("１２３Ａ４５６７")).toBe("123A4567");
  expect(normalizeAddress("コーポＡＢＣ１２ー３−４　ｂ棟")).toBe(
    "コーポABC12-3-4　b棟",
  );
});

it("rejects the combined name even alongside a company and preserves the split fields", async () => {
  await expect(
    read(
      "郵便番号,都道府県,市区町村,法人名,氏名\n0123456,北海道,町,会社,山田太郎",
    ),
  ).rejects.toThrow("未対応の列");
  const [r] = await read(
    "郵便番号,都道府県,市区町村,姓,名\n0123456,北海道,町,勅使河原,一",
  );
  expect(await read(encode([r]))).toEqual([r]);
  expect(errors({ ...r, 姓: "", 法人名: "見本社" })).toContain(
    "名を入力する場合は姓が必要です",
  );
});

it("normalizes address fields on import and export without altering names", async () => {
  const row = {
    ...empty(),
    郵便番号: "０１２－３４５６",
    都道府県: "北海道",
    市区町村: "見本市",
    町域: "見本町",
    番地: "０１−２ー３",
    "建物名・部屋番号": "コーポＡ００７号室",
    法人名: "第２商事",
    姓: "山田",
  };
  const expected = {
    ...row,
    郵便番号: "0123456",
    都道府県: "北海道",
    市区町村: "見本市",
    町域: "見本町",
    番地: "01-2-3",
    "建物名・部屋番号": "コーポA007号室",
  };
  expect(
    await read(
      "郵便番号,都道府県,市区町村,町域,番地,建物名・部屋番号,法人名,姓\n０１２－３４５６,北海道,見本市,見本町,０１−２ー３,コーポＡ００７号室,第２商事,山田",
    ),
  ).toEqual([expected]);
  expect(encode([row])).toBe(encode([expected]));
  expect(row["建物名・部屋番号"]).toBe("コーポＡ００７号室");
});
it("rejects merged address columns even alongside current columns", async () => {
  for (const legacy of ["住所1", "住所2"]) {
    await expect(
      read(
        `郵便番号,都道府県,市区町村,姓,${legacy}\n0123456,北海道,見本市,山田,町`,
      ),
    ).rejects.toThrow("未対応の列");
  }
});
