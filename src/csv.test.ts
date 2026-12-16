import { expect, it } from "vitest";
import { readCsv, encode, errors, honorific, empty, normalizeZip } from "./csv";
const read = (s: string) => readCsv(new File([s], "test.csv"));
it("reads minimal reordered input, skips blank rows and preserves zeros", async () => {
  const rows = await read(
    '氏名,住所1,extra,郵便番号\n\n山田,"北,町",a,０１２-３４５６',
  );
  expect(rows).toHaveLength(1);
  expect(normalizeZip(rows[0].郵便番号)).toBe("0123456");
  expect(errors(rows[0])).toEqual([]);
  expect(honorific(rows[0])).toBe("様");
  expect(encode(rows).startsWith("\ufeff種別,郵便番号")).toBe(true);
  expect(encode(rows)).toContain("\r\n");
  expect(await read(encode(rows))).toEqual(rows);
});
it("distinguishes organizations and senders", () => {
  const r = { ...empty(), 法人名: "会社" };
  expect(honorific(r)).toBe("御中");
  expect(honorific({ ...r, 種別: "差出人" })).toBe("");
  expect(honorific({ ...r, 法人名: "会社御中" })).toBe("");
  expect(errors(empty()).length).toBeGreaterThanOrEqual(3);
});
it("rejects structural mistakes", async () => {
  for (const s of [
    "住所1,氏名\n町,人",
    "郵便番号,氏名,住所1,氏名\n1,a,b,c",
    "郵便番号,氏名,住所1\n1,a,b,c",
  ])
    await expect(read(s)).rejects.toThrow();
});

it("reads Shift_JIS without corrupting leading zeroes", async () => {
  const rows = await readCsv(
    new File(
      [
        new Uint8Array([
          142, 129, 150, 188, 44, 143, 90, 143, 138, 49, 44, 151, 88, 149, 214,
          148, 212, 141, 134, 13, 10, 140, 169, 150, 123, 44, 142, 68, 150, 121,
          142, 115, 44, 48, 54, 48, 48, 48, 48, 48,
        ]),
      ],
      "test.csv",
    ),
  );
  expect(rows[0]).toMatchObject({
    氏名: "見本",
    住所1: "札幌市",
    郵便番号: "060-0000",
  });
});
