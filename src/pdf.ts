import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument,
  type PDFFont,
  type PDFPage,
  degrees,
  PrintScaling,
  rgb,
} from "pdf-lib";
import { honorific, normalizeZip, type Row } from "./csv";

export const papers = {
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  B5: [182, 257],
} as const;
export type Settings = {
  paper: keyof typeof papers;
  vertical: boolean;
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

type DrawLabel = (page: PDFPage, x: number, top: number) => void;
type Field = { text: string; ratio: number };

function verticalLayout(
  fields: Field[],
  font: PDFFont,
  nameSize: number,
  width: number,
  height: number,
): DrawLabel | undefined {
  const [zip, ...body] = fields;
  const parts = body.map(({ text, ratio }) => ({
    chars: Array.from(segmenter.segment(text), (part) => part.segment),
    ratio,
  }));
  let fallback: DrawLabel | undefined;
  for (const scale of scales) {
    const zipSize = nameSize * scale * zip.ratio;
    const zipWidth = font.widthOfTextAtSize(zip.text, zipSize);
    const header = font.heightAtSize(zipSize) * 1.4;
    if (zipWidth > width) continue;
    const columns: { chars: string[]; size: number; step: number }[] = [];
    let used = 0;
    let splitName = false;
    for (const { chars, ratio } of parts) {
      const size = nameSize * scale * ratio;
      const step = Math.max(font.heightAtSize(size), size) * 1.04;
      const capacity = Math.floor((height - header) / step);
      if (capacity < 1) {
        used = Infinity;
        break;
      }
      if (chars === parts.at(-1)?.chars && chars.length > capacity)
        splitName = true;
      used += Math.ceil(chars.length / capacity) * step * 1.18;
      if (used > width) break;
      for (let i = 0; i < chars.length; i += capacity)
        columns.push({ chars: chars.slice(i, i + capacity), size, step });
    }
    if (used > width) continue;
    const draw: DrawLabel = (page, x, top) => {
      let right = x + (width + used) / 2;
      page.drawText(zip.text, {
        x: Math.max(x, right - zipWidth),
        y: top - font.heightAtSize(zipSize, { descender: false }),
        font,
        size: zipSize,
      });
      for (const { chars, size, step } of columns) {
        const center = right - step * 0.59;
        right -= step * 1.18;
        const ascent = font.heightAtSize(size, { descender: false });
        const offset = ascent - font.heightAtSize(size) / 2;
        chars.forEach((char, i) => {
          const advance = font.widthOfTextAtSize(char, size);
          const mid = top - header - (i + 0.5) * step;
          const sideways =
            /^[ーｰ―‐–—−－〜～…（）()「」『』【】［］〈〉《》〔〕-]$/u.test(
              char,
            );
          if (sideways) {
            page.drawText(char, {
              font,
              size,
              x: center - offset,
              y: mid + advance / 2,
              rotate: degrees(-90),
            });
          } else {
            const shift = /^[、。]$/.test(char) ? size * 0.45 : 0;
            page.drawText(char, {
              font,
              size,
              x: center - advance / 2 + shift,
              y: mid - offset + shift,
            });
          }
        });
      }
    };
    // Prefer one column for names, but keep the largest fitting layout for long names.
    if (!splitName) return draw;
    fallback ??= draw;
  }
  return fallback;
}

function horizontalLayout(
  fields: Field[],
  font: PDFFont,
  nameSize: number,
  width: number,
  height: number,
): DrawLabel | undefined {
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
      return (page, x, top) => {
        let y = top - remaining / 2;
        for (const line of lines) {
          page.drawText(line.text, {
            x,
            y: y - font.heightAtSize(line.size, { descender: false }),
            size: line.size,
            font,
          });
          y -= line.height;
        }
      };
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

  const [width, height] = papers[settings.paper];
  const pageWidth = width * pointsPerMm;
  const pageHeight = height * pointsPerMm;
  const layout = settings.vertical ? verticalLayout : horizontalLayout;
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
    const top =
      pageHeight - margin - Math.floor(slot / 2) * rowHeight - padding;
    result(page, x, top);
  }
  return pdf.save({ useObjectStreams: false });
}
