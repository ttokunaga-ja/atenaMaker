import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PrintScaling, rgb, type PDFPage } from "pdf-lib";
import { lineOf, type Row } from "./csv";
import { sheetFor, type Settings, type Sheet } from "./sheet";
import { typeset } from "./typeset";

export type Output = {
  url: string;
  bytes: Uint8Array;
  sheet: Sheet;
  labels: NonNullable<ReturnType<typeof typeset>>["metrics"][];
};
const fonts = {
  sans: "/fonts/NotoSansJP-Regular.ttf",
  serif: "/fonts/NotoSerifJP-Regular.ttf",
};
const pt = 72 / 25.4;
function guides(page: PDFPage, s: Sheet) {
  const stroke = {
    thickness: 0.35,
    color: rgb(0.55, 0.55, 0.55),
    dashArray: [3, 3],
  };
  const x0 = s.originX * pt,
    y0 = s.originY * pt;
  for (let i = 0; i <= s.columns; i++) {
    const x = x0 + i * s.labelWidth * pt;
    page.drawLine({
      start: { x, y: y0 },
      end: { x, y: s.paperHeight * pt - y0 },
      ...stroke,
    });
  }
  for (let i = 0; i <= s.rows; i++) {
    const y = y0 + i * s.labelHeight * pt;
    page.drawLine({
      start: { x: x0, y },
      end: { x: s.paperWidth * pt - x0, y },
      ...stroke,
    });
  }
}
export async function generate(
  rows: Row[],
  settings: Settings,
): Promise<Omit<Output, "url">> {
  if (!rows.length) throw Error("印刷する宛名を選択してください。");
  if (
    rows.some((r) => (r.種別 || "宛名") !== (settings.back ? "差出人" : "宛名"))
  )
    throw Error("表面の宛名と裏面の差出人は別々に印刷してください。");
  if (!Number.isFinite(settings.size) || settings.size <= 0)
    throw Error("文字サイズが不正です。");
  const sheet = sheetFor(settings);
  if (!sheet.faces)
    throw Error(
      `${settings.paper}では${sheet.envelope}のラベル（${sheet.labelWidth} × ${sheet.labelHeight} mm）が印刷領域に収まりません。用紙をA4、JIS B5またはA3に変更してください。`,
    );
  const response = await fetch(fonts[settings.font]);
  if (!response.ok) throw Error("日本語フォントを読み込めませんでした。");
  const pdf = await PDFDocument.create();
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  pdf.registerFontkit(fontkit);
  // Subsetting these fonts drops visible glyphs in some PDF renderers.
  const font = await pdf.embedFont(await response.arrayBuffer());
  const coverage = new Set(font.getCharacterSet());
  const pad = settings.back ? 2 : 4;
  const cache = new Map<Row, NonNullable<ReturnType<typeof typeset>>>();
  const labels: Output["labels"] = [];
  let page: PDFPage;
  for (const [index, row] of rows.entries()) {
    let layout = cache.get(row);
    if (!layout) {
      const ref = lineOf(row)
        ? `CSVの${lineOf(row)}行目`
        : `印刷対象の ${index + 1} 件目`;
      layout = typeset(
        row,
        font,
        (sheet.labelWidth - 2 * pad) * pt,
        (sheet.labelHeight - 2 * pad) * pt,
        settings.vertical,
        settings.size,
      );
      if (!layout)
        throw Error(
          ref +
            "がラベルに収まりません。文字方向や基準サイズを変えるか、CSVの表記を確認してください。",
        );
      for (const m of layout.metrics) {
        if (
          m.lines.some((line) =>
            Array.from(line).some((c) => !coverage.has(c.codePointAt(0)!)),
          )
        )
          throw Error(
            ref +
              "の" +
              m.field +
              "に、選択した書体で表示できない文字があります。",
          );
      }
      cache.set(row, layout);
    }
    const slot = index % sheet.faces;
    if (slot === 0) {
      page = pdf.addPage([sheet.paperWidth * pt, sheet.paperHeight * pt]);
      if (settings.lines) guides(page, sheet);
    }
    const x = sheet.originX + (slot % sheet.columns) * sheet.labelWidth + pad;
    const top =
      sheet.paperHeight -
      sheet.originY -
      Math.floor(slot / sheet.columns) * sheet.labelHeight -
      pad;
    layout.draw(page!, x * pt, top * pt);
    labels.push(layout.metrics);
  }
  return { bytes: await pdf.save({ useObjectStreams: false }), sheet, labels };
}
