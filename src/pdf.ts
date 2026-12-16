import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, PrintScaling, rgb } from "pdf-lib";
import { honorific, normalizeZip, type Row } from "./csv";

type Settings = {
  faces: number;
  lines: boolean;
  font: "sans" | "serif";
  size: number;
};

const fonts = {
  sans: "/fonts/NotoSansJP-Regular.ttf",
  serif: "/fonts/NotoSerifJP-Regular.ttf",
};
const pointsPerMm = 72 / 25.4;
const pageWidth = 210 * pointsPerMm;
const pageHeight = 297 * pointsPerMm;
const margin = 8 * pointsPerMm;
const padding = 4 * pointsPerMm;
const scales = [1, 0.9, 0.8, 0.7, 0.6];
const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

type Line = { text: string; size: number; height: number };

function wrap(
  text: string,
  font: PDFFont,
  size: number,
  width: number,
  maxLines: number,
) {
  const lines: string[] = [];
  let current = "";
  for (const { segment } of segmenter.segment(text)) {
    if (font.widthOfTextAtSize(current + segment, size) <= width) {
      current += segment;
      continue;
    }
    if (
      !current ||
      lines.length + 1 >= maxLines ||
      font.widthOfTextAtSize(segment, size) > width
    ) {
      return;
    }
    lines.push(current);
    current = segment;
  }
  if (current) lines.push(current);
  return lines;
}

function layout(
  fields: { text: string; ratio: number }[],
  font: PDFFont,
  nameSize: number,
  width: number,
  height: number,
) {
  for (const scale of scales) {
    const lines: Line[] = [];
    let remaining = height;
    let placed = 0;
    for (const { text, ratio } of fields) {
      const size = nameSize * ratio * scale;
      const lineHeight = font.heightAtSize(size) * 1.2;
      const maxLines = Math.floor(remaining / lineHeight);
      const wrapped =
        maxLines > 0 ? wrap(text, font, size, width, maxLines) : undefined;
      if (!wrapped) break;
      lines.push(
        ...wrapped.map((part) => ({ text: part, size, height: lineHeight })),
      );
      remaining -= wrapped.length * lineHeight;
      placed++;
    }
    if (placed === fields.length) {
      return { lines, remaining };
    }
  }
}

export async function generate(
  rows: Row[],
  settings: Settings,
): Promise<Uint8Array> {
  if (rows.length === 0) throw new Error("印刷する宛名を選択してください。");
  if (![4, 6, 8, 10, 12, 20].includes(settings.faces))
    throw new Error("面数が不正です。");
  if (!Number.isFinite(settings.size) || settings.size <= 0)
    throw new Error("文字サイズが不正です。");

  const response = await fetch(fonts[settings.font]);
  if (!response.ok) throw new Error("日本語フォントを読み込めませんでした。");
  const pdf = await PDFDocument.create();
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  pdf.registerFontkit(fontkit);
  // Subsetting these fonts drops visible glyphs in some PDF renderers.
  const font = await pdf.embedFont(await response.arrayBuffer());
  const coverage = new Set(font.getCharacterSet());
  const columnWidth = (pageWidth - 2 * margin) / 2;
  const rowHeight = (pageHeight - 2 * margin) / (settings.faces / 2);
  const zipPrefix = "〒";

  for (const [index, row] of rows.entries()) {
    const zip = normalizeZip(row.郵便番号);
    const suffix = honorific(row);
    const fields = [
      { text: zipPrefix + zip.slice(0, 3) + "-" + zip.slice(3), ratio: 0.7 },
      { text: row.住所1, ratio: 0.75 },
      { text: row.住所2, ratio: 0.75 },
      {
        text: row.法人名 + (row.氏名 || row.部署名 ? "" : suffix),
        ratio: row.氏名 ? 0.85 : 1,
      },
      {
        text: row.部署名 + (row.部署名 && !row.氏名 ? suffix : ""),
        ratio: row.氏名 ? 0.75 : 1,
      },
      { text: row.役職名, ratio: 0.75 },
      { text: row.氏名 ? row.氏名 + suffix : "", ratio: 1 },
    ].flatMap(({ text, ratio }) =>
      text
        .split(/\r\n|[\r\n]/)
        .filter(Boolean)
        .map((line) => ({ text: line, ratio })),
    );
    if (
      fields.some(({ text }) =>
        [...text].some((character) => !coverage.has(character.codePointAt(0)!)),
      )
    ) {
      throw new Error(
        `印刷対象の ${index + 1} 件目に、選択した書体で表示できない文字があります。`,
      );
    }
    const result = layout(
      fields,
      font,
      settings.size,
      columnWidth - 2 * padding,
      rowHeight - 2 * padding,
    );
    if (!result) {
      throw new Error(
        `印刷対象の ${index + 1} 件目が、選択した用紙の面に収まりません。面数か文字サイズを減らしてください。`,
      );
    }

    const slot = index % settings.faces;
    const page =
      slot === 0
        ? pdf.addPage([pageWidth, pageHeight])
        : pdf.getPage(pdf.getPageCount() - 1);
    if (slot === 0 && settings.lines) {
      const stroke = {
        thickness: 0.35,
        color: rgb(0.55, 0.55, 0.55),
        dashArray: [3, 3],
      };
      for (let column = 0; column <= 2; column++) {
        const x = margin + column * columnWidth;
        page.drawLine({
          start: { x, y: margin },
          end: { x, y: pageHeight - margin },
          ...stroke,
        });
      }
      for (let line = 0; line <= settings.faces / 2; line++) {
        const y = margin + line * rowHeight;
        page.drawLine({
          start: { x: margin, y },
          end: { x: pageWidth - margin, y },
          ...stroke,
        });
      }
    }

    const x = margin + (slot % 2) * columnWidth + padding;
    let y =
      pageHeight -
      margin -
      Math.floor(slot / 2) * rowHeight -
      padding -
      result.remaining / 2;
    for (const line of result.lines) {
      page.drawText(line.text, {
        x,
        y: y - font.heightAtSize(line.size, { descender: false }),
        size: line.size,
        font,
      });
      y -= line.height;
    }
  }
  return pdf.save({ useObjectStreams: false });
}
