import Papa from "papaparse";
export const addressKeys = [
  "都道府県",
  "市区町村",
  "町域",
  "番地",
  "建物名・部屋番号",
] as const;
export const columns = [
  "郵便番号",
  ...addressKeys,
  "法人名",
  "部署名",
  "役職名",
  "姓",
  "名",
  "敬称",
] as const;
export type Row = Record<(typeof columns)[number], string>;
export const empty = (): Row => ({
  郵便番号: "",
  都道府県: "",
  市区町村: "",
  町域: "",
  番地: "",
  "建物名・部屋番号": "",
  法人名: "",
  部署名: "",
  役職名: "",
  姓: "",
  名: "",
  敬称: "",
});
export const personName = (r: Row, separator = " ") =>
  [r.姓, r.名]
    .map((s) => s.trim().replace(/[ 　]+/gu, " "))
    .filter(Boolean)
    .join(separator);
const halfWidth = (s: string) =>
  s.replace(/[０-９Ａ-Ｚａ-ｚ]/gu, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0),
  );
const separators = /[-‐‑‒–—―−－﹣ーｰ]/gu;
export const normalizeZip = (s: string) =>
  halfWidth(s).replace(/\s/gu, "").replace(/^〒/u, "").replace(separators, "");
export const displayZip = (value: string) =>
  normalizeZip(value).replace(/^(\d{3})(\d{4})$/, "〒$1-$2");
export const normalizeAddress = (s: string) =>
  halfWidth(s).replace(separators, (mark, index, text) =>
    mark === "－" ||
    (/\d/u.test(text[index - 1]) && /\d/u.test(text[index + 1]))
      ? "-"
      : mark,
  );
export const streetAddress = (row: Row) =>
  row.都道府県 + row.市区町村 + row.町域 + row.番地;
export function normalizeRow(row: Row): Row {
  const result = { ...row, 郵便番号: normalizeZip(row.郵便番号) };
  for (const key of addressKeys)
    result[key] = normalizeAddress(row[key].trim());
  return result;
}
const honorificSuffix = /(様|御中|殿|先生)$/u;
export const hasHonorific = (r: Row) =>
  [personName(r), r.部署名, r.法人名].some((value) =>
    honorificSuffix.test(value.trim()),
  );

export function honorific(r: Row) {
  if (honorificSuffix.test(personName(r) || r.部署名 || r.法人名)) return "";
  return r.敬称 || (r.姓 ? "様" : "御中");
}
export function errors(r: Row) {
  const issues: string[] = [];
  if (!/^\d{7}$/.test(normalizeZip(r.郵便番号)))
    issues.push("郵便番号は7桁で入力してください");
  if (!r.都道府県.trim() || !r.市区町村.trim())
    issues.push("都道府県と市区町村を入力してください。");
  if (r.名.trim() && !r.姓.trim())
    issues.push("名を入力する場合は姓が必要です");
  if (!r.姓.trim() && !r.法人名.trim()) issues.push("姓または法人名が必要です");
  if (
    r.姓 &&
    (r.敬称 === "御中" || /御中$/.test(r.法人名) || /御中$/.test(r.部署名))
  )
    issues.push("個人宛に御中は使えません");
  if (Object.values(r).some((s) => /^[=+@-]|[\r\n\t\0]/.test(s)))
    issues.push("先頭の = + @ - や改行・制御文字は使えません");
  return issues;
}
const lines = new WeakMap<Row, number>();
export const lineOf = (r: Row) => lines.get(r);
export async function readCsv(file: File) {
  const bytes = await file.arrayBuffer();
  let source: string;
  try {
    source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    try {
      source = new TextDecoder("shift_jis", { fatal: true }).decode(bytes);
    } catch {
      throw Error("UTF-8 または Shift_JIS で保存してください");
    }
  }
  const parsed = Papa.parse<string[]>(source, { delimiter: "," });
  if (parsed.errors.length) throw Error("CSVの引用符を確認してください");
  const [first, ...data] = parsed.data;
  const keys = first?.map((k) => k.trim()) ?? [];
  if (keys.some((key) => !columns.some((column) => column === key)))
    throw Error("CSVに未対応の列があります");
  if (
    !keys.includes("郵便番号") ||
    !keys.includes("都道府県") ||
    !keys.includes("市区町村") ||
    !(keys.includes("姓") || keys.includes("法人名"))
  )
    throw Error(
      "先頭行に「郵便番号」「都道府県」「市区町村」と「姓」または「法人名」が必要です",
    );
  if (columns.some((c) => keys.indexOf(c) !== keys.lastIndexOf(c)))
    throw Error("列名が重複しています");
  const rows: Row[] = [];
  let line = 2;
  for (const cells of data) {
    const start = line;
    line +=
      1 + cells.reduce((n, s) => n + (s.match(/\r\n|\n|\r/g)?.length ?? 0), 0);
    if (cells.every((s) => !s.trim())) continue;
    if (cells.length !== keys.length)
      throw Error(start + "行目の列数が合いません");
    const row = empty();
    for (const key of columns)
      row[key] = cells[keys.indexOf(key)]?.trim() || row[key];
    const normalized = normalizeRow(row);
    lines.set(normalized, start);
    rows.push(normalized);
  }
  if (!rows.length) throw Error("住所データがありません");
  return rows;
}
export const encode = (rows: Row[]) =>
  "\ufeff" +
  Papa.unparse(rows.map(normalizeRow), {
    columns: [...columns],
    newline: "\r\n",
  });
export function exportCsv(rows: Row[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([encode(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "atena.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
