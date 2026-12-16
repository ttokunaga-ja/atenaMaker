import Papa from "papaparse";
const columns = [
  "郵便番号",
  "住所1",
  "住所2",
  "法人名",
  "部署名",
  "役職名",
  "氏名",
  "敬称",
] as const;
export type Row = Record<(typeof columns)[number], string>;
export const empty = (): Row => ({
  郵便番号: "",
  住所1: "",
  住所2: "",
  法人名: "",
  部署名: "",
  役職名: "",
  氏名: "",
  敬称: "",
});
export const normalizeZip = (s: string) =>
  s
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248))
    .replace(/[-－‐ー\s]/g, "");
const honorificSuffix = /(様|御中|殿|先生)$/u;
export const hasHonorific = (r: Row) =>
  [r.氏名, r.部署名, r.法人名].some((value) =>
    honorificSuffix.test(value.trim()),
  );

export function honorific(r: Row) {
  if (honorificSuffix.test(r.氏名 || r.部署名 || r.法人名)) return "";
  return r.敬称 || (r.氏名 ? "様" : "御中");
}
export function errors(r: Row) {
  const issues: string[] = [];
  if (!/^\d{7}$/.test(normalizeZip(r.郵便番号)))
    issues.push("郵便番号は7桁で入力してください");
  if (!r.住所1.trim()) issues.push("住所1が必要です");
  if (!r.氏名.trim() && !r.法人名.trim())
    issues.push("氏名または法人名が必要です");
  if (
    r.氏名 &&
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
  if (
    !keys.includes("郵便番号") ||
    !keys.includes("住所1") ||
    !(keys.includes("氏名") || keys.includes("法人名"))
  )
    throw Error(
      "先頭行に「郵便番号」「住所1」と「氏名」または「法人名」が必要です",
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
    const zip = normalizeZip(row.郵便番号);
    if (/^\d{7}$/.test(zip))
      row.郵便番号 = zip.slice(0, 3) + "-" + zip.slice(3);
    lines.set(row, start);
    rows.push(row);
  }
  if (!rows.length) throw Error("住所データがありません");
  return rows;
}
export const encode = (rows: Row[]) =>
  "\ufeff" + Papa.unparse(rows, { columns: [...columns], newline: "\r\n" });
export function exportCsv(rows: Row[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([encode(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "atena.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
