import {
  pushGraphicsState,
  popGraphicsState,
  concatTransformationMatrix,
} from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PrintScaling, rgb, type PDFPage } from "pdf-lib";
import { lineOf, type Row } from "./csv";
import {
  papers,
  sheetFor,
  labelSize,
  cutPositions,
  type Settings,
  type Sheet,
} from "./sheet";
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
function guides(page: PDFPage, s: Sheet, count: number) {
  const stroke = {
    thickness: 0.35,
    color: rgb(0.55, 0.55, 0.55),
    dashArray: [3, 3],
  };
  const cuts = cutPositions(s, count);
  for (const { at, from, to } of cuts.x)
    page.drawLine({
      start: { x: at * pt, y: (s.paperHeight - from) * pt },
      end: { x: at * pt, y: (s.paperHeight - to) * pt },
      ...stroke,
    });
  for (const { at, from, to } of cuts.y)
    page.drawLine({
      start: { x: from * pt, y: (s.paperHeight - at) * pt },
      end: { x: to * pt, y: (s.paperHeight - at) * pt },
      ...stroke,
    });
}
export async function generate(
  rows: Row[],
  settings: Settings,
): Promise<Omit<Output, "url">> {
  if (!rows.length) throw Error("出力する住所を選択してください。");
  if (!Number.isFinite(settings.size) || settings.size <= 0)
    throw Error("文字サイズが不正です。");
  const sheet = sheetFor(settings);
  if (!sheet.faces) {
    const options = (Object.keys(papers) as Settings["paper"][]).filter(
      (paper) => sheetFor({ ...settings, paper }).faces > 0,
    );
    throw Error(
      `${settings.paper}では${sheet.envelope}のラベル（${labelSize(sheet)}）が印刷領域に収まりません。用紙を${options.join("・")}に変更してください。`,
    );
  }
  const response = await fetch(fonts[settings.font]);
  if (!response.ok) throw Error("日本語フォントを読み込めませんでした。");
  const pdf = await PDFDocument.create();
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  pdf.registerFontkit(fontkit);
  // Subsetting these fonts drops visible glyphs in some PDF renderers.
  const font = await pdf.embedFont(await response.arrayBuffer());
  const coverage = new Set(font.getCharacterSet());
  const pad = settings.back ? 2 : 4;
  const offsetX = settings.direct ? settings.offsetX : 0,
    offsetY = settings.direct ? settings.offsetY : 0;
  const cache = new Map<Row, NonNullable<ReturnType<typeof typeset>>>();
  const labels: Output["labels"] = [];
  let page: PDFPage;
  for (const [index, row] of rows.entries()) {
    let layout = cache.get(row);
    if (!layout) {
      const ref = lineOf(row)
        ? `CSVの${lineOf(row)}行目`
        : `出力対象の ${index + 1} 件目`;
      layout = typeset(
        row,
        font,
        (sheet.contentWidth - 2 * pad) * pt,
        (sheet.contentHeight - 2 * pad) * pt,
        settings.vertical,
        settings.size,
        settings.back,
        sheet,
      );
      if (!layout)
        throw Error(
          ref +
            `が${settings.direct ? "封筒" : "ラベル"}に収まりません。基準サイズやCSVの表記を確認してください。`,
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
      if (sheet.rotate)
        page.pushOperators(
          concatTransformationMatrix(
            -1,
            0,
            0,
            -1,
            sheet.paperWidth * pt,
            sheet.paperHeight * pt,
          ),
        );
      if (settings.lines && !settings.direct)
        guides(page, sheet, Math.min(sheet.faces, rows.length - index));
    }
    const { x, y, rotated } = sheet.slots[slot];
    // Local origin is the top left of the upright label. Rotate the whole
    // drawing clockwise on the sheet, including vertical text and punctuation.
    const left = (x + offsetX) * pt,
      top = (sheet.paperHeight - y - offsetY) * pt;
    page!.pushOperators(
      pushGraphicsState(),
      rotated
        ? concatTransformationMatrix(
            0,
            -1,
            1,
            0,
            left + sheet.labelHeight * pt,
            top,
          )
        : concatTransformationMatrix(1, 0, 0, 1, left, top),
    );
    layout.draw(
      page!,
      ((sheet.labelWidth - sheet.contentWidth) / 2 + pad) * pt,
      -sheet.bodyTop * pt,
    );
    page!.pushOperators(popGraphicsState());
    labels.push(layout.metrics);
  }
  return { bytes: await pdf.save({ useObjectStreams: false }), sheet, labels };
}
