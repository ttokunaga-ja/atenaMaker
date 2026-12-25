import { namePoints, standardSizes, type Sheet } from "./sheet";
import { degrees, type PDFFont, type PDFPage } from "pdf-lib";
import { verticalAddress } from "./address";
import {
  streetAddress,
  personName,
  honorific,
  normalizeZip,
  type Row,
} from "./csv";

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
const words = new Intl.Segmenter("ja", { granularity: "word" });
const cannotStart =
  /^[、。，．・：；！？）)」』】］\]〉》〕ーｰ々ヽヾゝゞぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/u;
const cannotEnd = /[（(「『【［\[〈《〔]$/u;
const sideways = /^[ーｰ―‐–—−－〜～…（）()「」『』【】［］\[\]〈〉《》〔〕-]$/u;
const numeric = /^[0-9０-９]+$/u;
const streetNumber =
  /(?:[0-9０-９〇零一二三四五六七八九十百千]+(?:丁目|番地|番|号(?!室))){2,}/gu;
const kanjiNumber =
  /[〇一二三四五六七八九十]+(?:[―の][〇一二三四五六七八九十]+)*(?:丁目|番地|番|号室|号|階)?/gu;
const buildingCode =
  /(?:[a-zA-ZＡ-Ｚａ-ｚ]+[-－]?[〇一二三四五六七八九]+(?:号室)?|[〇一二三四五六七八九]+[a-zA-ZＡ-Ｚａ-ｚ]+)/gu;
const floorAndRoom =
  /[0-9０-９〇一二三四五六七八九十]+(?:階|[FＦ])[0-9０-９〇一二三四五六七八九十]+(?:号室|号)?/gu;
const corporateForm =
  /株式会社|有限会社|合同会社|合資会社|合名会社|(?:一般|公益)(?:社団|財団)法人|特定非営利活動法人|[（(][株有同][）)]|㈱|㈲/gu;
const parenthesized = /（[^（）]+）|\([^()]+\)/gu;
const addressNumberStart =
  /^(?:[0-9０-９]|[〇零一二三四五六七八九十百千]+(?:丁目|番地|番|号|階))/u;
const buildingEnd =
  /(?:ビルディング|ビル|タワー|ハイツ|マンション|センター|コーポ|棟)$/u;
const protectedRuns =
  /(?:株式会社|有限会社|合同会社|一般社団法人|一般財団法人|公益社団法人|公益財団法人|特定非営利活動法人|[0-9０-９]+(?:[-‐‑–－ーの][0-9０-９]+)*(?:丁目|番地|番|号室|号|階)?|[A-Za-zＡ-Ｚａ-ｚ0-9０-９]+(?:[-‐‑–－][A-Za-zＡ-Ｚａ-ｚ0-9０-９]+)*)/gu;
const semanticEnd =
  /(?:都|道|府|県|市|区|郡|町|村|丁目|番地|番|号室|号|階|株式会社|有限会社|合同会社|法人|部署|部|課|室)$/u;

type Field = {
  field: string;
  text: string;
  base: number;
  min: number;
  max: number;
  group: number;
  title: string;
  titleStart: number;
  titleEnd: number;
  honorific?: string;
  nameBoundary?: number;
};

type Unit = { text: string; index: number };
type Option = {
  size: number;
  lines: Unit[][];
  used: number;
  step: number;
  compact: boolean;
  clearance?: number;
  cost: number;
};

function fieldsFor(
  row: Row,
  nameSize: number,
  organization: boolean,
  sender: boolean,
  sizes: typeof standardSizes,
  vertical: boolean,
): Field[] {
  const suffix = sender ? "" : honorific(row);
  const fields: Field[] = [];
  const add = (
    field: string,
    text: string,
    base: number,
    min: number,
    max: number,
    group: number,
    title = "",
    ending = "",
  ) => {
    if (!text) return;
    const titleFirst = field === "氏名";
    fields.push({
      field,
      text: (titleFirst ? [title, text, ending] : [text, title, ending])
        .filter(Boolean)
        .join("　"),
      nameBoundary:
        titleFirst && row.名.trim()
          ? (title ? title.length + 1 : 0) +
            personName({ ...row, 名: "" }).length +
            1
          : undefined,
      titleStart: titleFirst ? 0 : text.length,
      titleEnd: titleFirst ? title.length + 1 : text.length + title.length + 1,
      base,
      min,
      max,
      group,
      title,
      honorific: ending || text.match(/(御中|先生|様|殿)$/u)?.[0],
    });
  };
  const digits = normalizeZip(row.郵便番号).replace(/[0-9]/g, (digit) =>
    String.fromCharCode(0xff10 + Number(digit)),
  );
  const zipSize = sender ? 9.5 : sizes.zip;
  add(
    "郵便番号",
    digits.slice(0, 3) + "－" + digits.slice(3),
    zipSize,
    9.5,
    zipSize,
    0,
  );
  const street = streetAddress(row);
  const building = row["建物名・部屋番号"];
  add(
    "住所",
    vertical ? verticalAddress(street) : street,
    sender ? 10 : sizes.address,
    sender ? 8 : 10,
    sender ? 11 : sizes.address + 2,
    1,
  );
  add(
    "建物名・部屋番号",
    vertical ? verticalAddress(building) : building,
    sender ? 9 : sizes.building,
    sender ? 7.5 : 9,
    sender ? 10 : sizes.building + 2,
    1,
  );
  add(
    "法人名",
    row.法人名,
    sender ? 11 : sizes.company,
    sender ? 8 : 11,
    sender ? 12 : sizes.company + 2,
    2,
    !organization || row.部署名 ? "" : row.役職名,
    row.姓 || row.部署名 ? "" : suffix,
  );
  add(
    "部署名",
    row.部署名,
    sender ? 9 : sizes.department,
    sender ? 7.5 : 10,
    sender ? 10 : sizes.department + 2,
    2,
    organization ? row.役職名 : "",
    row.姓 ? "" : suffix,
  );
  add(
    "氏名",
    personName(row, /^[a-zA-Z]/u.test(row.姓) ? " " : "　"),
    nameSize,
    sender ? 9 : Math.min(14, nameSize),
    sender ? 13 : Math.max(sizes.name + 2, nameSize + 3),
    3,
    organization ? "" : row.役職名,
    suffix,
  );
  return fields;
}

function unitsFor(text: string, vertical: boolean): Unit[] {
  const units = Array.from(segmenter.segment(text), ({ segment, index }) => ({
    text: segment,
    index,
  }));
  if (!vertical) return units;
  const result: Unit[] = [];
  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    if (numeric.test(unit.text) && !numeric.test(units[i - 1]?.text ?? "")) {
      let end = i + 1;
      while (end < units.length && numeric.test(units[end].text)) end++;
      if (end - i === 2) {
        result.push({
          text: unit.text + units[end - 1].text,
          index: unit.index,
        });
        i = end - 1;
        continue;
      }
    }
    result.push(unit);
  }
  return result;
}

function breakCosts(field: Field, units: Unit[]) {
  const { text } = field;
  // Only the separator supplied by the two CSV columns is a legal name break.
  if (field.group === 3)
    return {
      balance: false,
      penalties: units.map(({ index }) =>
        index === 0 || index === field.nameBoundary ? 0 : Infinity,
      ),
    };
  const address = field.group === 1;
  const company = field.field === "法人名";
  const balance = address || company;
  const forms = company ? [...text.matchAll(corporateForm)] : [];
  const abbreviations = company ? [...text.matchAll(parenthesized)] : [];
  const wordStarts = new Set(
    balance ? Array.from(words.segment(text), ({ index }) => index) : [],
  );
  const protectedRanges = [
    ...text.matchAll(protectedRuns),
    ...text.matchAll(streetNumber),
    ...(address
      ? [
          ...text.matchAll(floorAndRoom),
          ...text.matchAll(kanjiNumber),
          ...text.matchAll(buildingCode),
        ]
      : []),
    ...forms,
  ].map((match) => [match.index, match.index + match[0].length]);
  if (field.title) {
    const attached = units
      .filter((unit) => unit.index < field.titleStart)
      .at(-2);
    protectedRanges.push([attached?.index ?? 0, field.titleEnd]);
  }
  if (field.honorific) {
    const firstHonorific = text.length - field.honorific.length;
    const lastWord = text.slice(0, firstHonorific).trimEnd();
    const attached = units
      .filter((unit) => unit.index < lastWord.length)
      .at(-2);
    protectedRanges.push([attached?.index ?? 0, text.length]);
  }
  const penalties = units.map(({ index, text: unit }, i) => {
    if (!i) return 0;
    const previous = units[i - 1].text;
    if (
      cannotStart.test(unit) ||
      cannotEnd.test(previous) ||
      protectedRanges.some(([start, end]) => index > start && index < end)
    )
      return Infinity;
    for (const match of abbreviations) {
      if (index > match.index && index < match.index + match[0].length)
        return 6;
    }
    const before = text.slice(0, index);
    const after = text.slice(index);
    if (company) {
      for (const match of forms) {
        const end = match.index + match[0].length;
        if (
          (match.index === 0 &&
            index >= end &&
            before.slice(end).trim().length < 2) ||
          (index <= match.index &&
            text.slice(index, match.index).trim().length < 2)
        )
          return 3;
      }
      if (previous === "・") return 0;
    }
    if (/^\s$/u.test(previous)) return 0;
    if (address && addressNumberStart.test(after) && !numeric.test(previous))
      return 0;
    if (address && buildingEnd.test(before)) return 0.04;
    if (semanticEnd.test(before)) return 0.04;
    if (wordStarts.has(index)) return 0.28;
    return 0.85;
  });
  return { penalties, balance };
}

function wrap(
  units: Unit[],
  { penalties, balance }: ReturnType<typeof breakCosts>,
  lengths: number[],
  available: number,
) {
  const best = new Array<number>(units.length + 1).fill(Infinity);
  const starts = new Array<number>(units.length + 1);
  best[0] = 0;
  for (let start = 0; start < units.length; start++) {
    if (
      !Number.isFinite(best[start] + penalties[start]) ||
      /^\s$/u.test(units[start].text)
    )
      continue;
    let lineLength = 0;
    for (let end = start + 1; end <= units.length; end++) {
      const trailingSpace = /^\s$/u.test(units[end - 1].text);
      const visibleLength = lineLength + (trailingSpace ? 0 : lengths[end - 1]);
      lineLength += lengths[end - 1];
      if (visibleLength > available + 0.00001) break;
      if (end < units.length && !Number.isFinite(penalties[end])) continue;
      const orphan =
        start > 0 && end === units.length && end - start < 3 ? 5 : 0;
      const slackWeight =
        end === units.length && (start === 0 || !balance)
          ? 0
          : balance
            ? 1
            : 0.65;
      const slack =
        ((available - visibleLength) / available) ** 2 * slackWeight;
      const score = best[start] + penalties[start] + 2 + slack + orphan;
      if (score < best[end]) {
        best[end] = score;
        starts[end] = start;
      }
    }
  }
  if (!Number.isFinite(best[units.length])) return;
  const lines: Unit[][] = [];
  for (let end = units.length; end > 0; end = starts[end]) {
    const line = units.slice(starts[end], end);
    while (line.length && /^\s$/u.test(line[line.length - 1].text)) line.pop();
    lines.push(line);
  }
  return { lines: lines.reverse(), cost: (best[units.length] - 2) * 0.6 };
}

function textOf(line: Unit[]) {
  return line.map((unit) => unit.text).join("");
}

export function typeset(
  row: Row,
  font: PDFFont,
  width: number,
  height: number,
  vertical: boolean,
  size: number,
  sender = false,
  sheet?: Sheet,
) {
  if (!(width > 0 && height > 0 && size > 0)) return;

  const ascent = font.heightAtSize(1, { descender: false });
  const fullHeight = font.heightAtSize(1);
  const advances = new Map<string, number>();
  const advance = (text: string) => {
    const cached = advances.get(text);
    if (cached !== undefined) return cached;
    const measured = font.widthOfTextAtSize(text, 1);
    advances.set(text, measured);
    return measured;
  };
  function compose(organization: boolean) {
    const sizes = sheet?.sizes ?? standardSizes;
    const fields = fieldsFor(
      row,
      sender ? size : namePoints(size, sizes),
      organization,
      sender,
      sizes,
      vertical,
    );
    const zip = fields[0];
    const postcode = sheet?.postcode;
    const front = !!postcode;
    // Coordinates are local to the upright label, with y decreasing downwards.
    const mm = 72 / 25.4;
    const frame = postcode?.frame;
    const belowZip = frame
      ? -(frame.top + frame.height) * mm - sizes.address
      : postcode
        ? -postcode.top * mm - fullHeight * zip.base - sizes.address
        : 0;
    const clearTop = (left: number, right: number) => {
      if (!sheet || !postcode) return 0;
      const landscape = sheet.envelopeWidth > sheet.envelopeHeight;
      const intersects = landscape
        ? right >
          (sheet.envelopeWidth - sheet.left - sheet.cancellation.width) * mm
        : left < (sheet.cancellation.width - sheet.left) * mm;
      return intersects
        ? Math.min(belowZip, (sheet.top - sheet.cancellation.height) * mm)
        : belowZip;
    };
    const bottom = sheet && front ? -(sheet.labelHeight - sheet.safe) * mm : 0;
    const bodyHeight = front ? belowZip - bottom : height;

    const nameCenter = sheet ? (-sheet.labelHeight * mm) / 2 : 0;
    const recipient = row.姓 ? 3 : 2;
    const inset = sheet ? (sheet.addressInset * 72) / 25.4 : 0;
    const half = sheet ? (sheet.labelWidth * 72) / 25.4 / 2 : width / 2;
    const radius = half - inset;
    const safeEdge = (sheet?.safe ?? 5) * mm;
    const availableFromAddress = front ? radius + half - safeEdge : width;
    const frontLeft = (
      field: Field,
      line: Unit[],
      size: number,
      span: number,
    ) => {
      if (field.group === recipient) {
        const prefix =
          field.titleStart === 0 && field.title && line[0].index === 0
            ? advance(field.text.slice(0, field.titleEnd)) * roleSize(size)
            : 0;
        return Math.max(safeEdge, half - (span + prefix) / 2);
      }
      const offset =
        field.group === 2
          ? width * 0.12
          : field.field === "建物名・部屋番号"
            ? size
            : 0;
      return inset + Math.min(offset, availableFromAddress - span);
    };
    const gap = (i: number) =>
      i > 0 && fields[i].group !== fields[i - 1].group
        ? sender
          ? 1.2
          : 3.5
        : 0;
    const roleBase = sender ? 8.5 : sizes.role;
    const roleSize = (size: number) => Math.min(size, roleBase);
    const isRole = (field: Field, index: number) =>
      field.title && index >= field.titleStart && index < field.titleEnd;
    const runs = (line: Unit[], field: Field, size: number) => {
      const result: { text: string; size: number }[] = [];
      for (const unit of line) {
        const runSize = isRole(field, unit.index) ? roleSize(size) : size;
        const last = result.at(-1);
        if (last?.size === runSize) last.text += unit.text;
        else result.push({ text: unit.text, size: runSize });
      }
      return result;
    };
    const cellHeight = (text: string, compact = false) => {
      if (compact)
        return text.trim()
          ? Math.max(1.06, numeric.test(text) ? 0 : advance(text))
          : 0.25;
      if (!text.trim()) return 0.55;
      return Math.max(1.05, fullHeight, numeric.test(text) ? 0 : advance(text));
    };
    const options = (
      field: Field,
      primary: number,
      columns: boolean,
    ): Option[] => {
      const units = unitsFor(field.text, columns);
      if (units.length > 1000) return [];
      const costs = breakCosts(field, units);
      const step = columns ? Math.max(1.05, fullHeight) : fullHeight;
      const compact =
        columns &&
        field.group === 3 &&
        (!field.title || (front && !row.法人名 && !row.部署名)) &&
        units.reduce((sum, u) => sum + cellHeight(u.text), 0) * field.min >
          primary;
      const lengths = units.map(({ text }) =>
        columns ? cellHeight(text, compact) : advance(text),
      );
      const choices: Option[] = [];
      const shortName = front && field.group === 3 && !field.title;
      const extra = shortName
        ? Math.max(
            3,
            field.base *
              Math.min(0.35, (8 - Array.from(row.姓 + row.名).length) * 0.06),
          )
        : 3;
      const maximum = shortName
        ? Math.max(field.max, field.base + extra)
        : field.max;
      for (
        let candidate = field.min;
        candidate <= maximum + 0.001;
        candidate += 0.5
      ) {
        const relative = roleSize(candidate) / candidate;
        const adjustedLengths = field.title
          ? lengths.map((length, index) =>
              isRole(field, units[index].index) ? length * relative : length,
            )
          : lengths;
        const result =
          field.group === 0
            ? advance(field.text) * candidate <= primary
              ? { lines: [units], cost: 0 }
              : undefined
            : wrap(units, costs, adjustedLengths, primary / candidate);
        if (!result) continue;
        let offCenter = false;
        let clearance = 0;
        const pitch =
          sender && field === zip
            ? candidate * 1.02
            : candidate * (step + (sender ? 0.035 : columns ? 0.16 : 0.15));
        if (!columns) {
          const widths = result.lines.map((line) =>
            runs(line, field, candidate).reduce(
              (sum, run) => sum + advance(run.text) * run.size,
              0,
            ),
          );
          if (widths.some((w) => w > primary + 0.00001)) continue;
          if (front)
            widths.forEach((span, i) => {
              const left = frontLeft(field, result.lines[i], candidate, span);
              clearance = Math.max(
                clearance,
                belowZip - clearTop(left, left + span) - i * pitch,
              );
            });
          if (front && field.group === 3 && field.title) {
            // Reserve matching space opposite a leading title to center the name.
            const prefix =
              advance(field.text.slice(0, field.titleEnd)) *
              roleSize(candidate);
            offCenter = widths[0] + prefix > 2 * (half - safeEdge);
          }
        }
        const difference = (field.base - candidate) / field.base;
        const fitCost =
          difference > 0 ? 13 * difference ** 2 : 5 * difference ** 2;
        const enlargement =
          field.group > 0 && result.lines.length === 1
            ? Math.max(
                0,
                Math.min(
                  candidate - field.base,
                  field.group === 3 ? extra : 1.5,
                ),
              ) * 0.13
            : 0;
        choices.push({
          size: candidate,
          clearance,
          lines: result.lines,
          compact,
          cost:
            result.cost +
            (offCenter ? 5 : 0) +
            fitCost -
            enlargement +
            (field.group === 3 && result.lines.length > 1 ? 50 : 0),
          step: pitch,
          used: pitch * result.lines.length,
        });
      }
      return choices;
    };
    type Plan = { choices: Option[]; used: number; cost: number };
    const limits = new Map<number, number>();
    const plan = (
      start: number,
      primary: number,
      capacity: number,
      columns: boolean,
      centered = false,
    ) => {
      let states: Plan[] = [{ choices: [], used: 0, cost: 0 }];
      for (let i = start; i < fields.length; i++) {
        const lineLimit =
          front && !columns && fields[i].group !== recipient
            ? availableFromAddress
            : primary;
        const choices = options(fields[i], limits.get(i) ?? lineLimit, columns);
        const combined: Plan[] = [];
        for (const state of states) {
          for (const option of choices) {
            // Measure from the first address axis to the recipient block center.
            const span = centered
              ? option.used * (fields[i].group === recipient ? 0.5 : 1) -
                (i === 1 ? option.step / 2 : 0)
              : option.used;
            const used =
              Math.max(
                state.used + (front && i === 1 ? 0 : gap(i)),
                option.clearance ?? 0,
              ) + span;
            if (used <= capacity)
              combined.push({
                choices: [...state.choices, option],
                used,
                cost: state.cost + option.cost,
              });
          }
        }
        combined.sort((a, b) => a.used - b.used || a.cost - b.cost);
        let cost = Infinity;
        states = combined.filter((state) => {
          if (state.cost >= cost - 0.00001) return false;
          cost = state.cost;
          return true;
        });
        if (!states.length) return;
      }
      return states.at(-1);
    };
    const breaks = Math.max(
      1,
      fields.filter((f, i) => i > 1 && f.group !== fields[i - 1].group).length,
    );
    const recipientSpanOf = (body: Option[]) =>
      body.reduce(
        (n, o, i) => n + (fields[i + 1].group === recipient ? o.used : 0),
        0,
      );
    const columnGeometry = (body: Option[]) => {
      const right = half + radius + body[0].step / 2;
      const occupied = body.reduce(
        (n, o, i) => n + o.used + (i ? gap(i + 1) : 0),
        0,
      );
      const space =
        Math.max(0, right - half - occupied + recipientSpanOf(body) / 2) /
        breaks;
      return { right, space };
    };
    function frontBody(): Plan | undefined {
      if (!vertical) return plan(1, 2 * (half - safeEdge), bodyHeight, false);
      // Only constrain fields whose chosen columns cross the postmark zone.
      // Each retry fixes at least one field to the smaller available height.
      for (;;) {
        const body =
          plan(1, bodyHeight, radius, true, true) ??
          plan(1, bodyHeight, availableFromAddress, true);
        if (!body) return;
        let { right, space } = columnGeometry(body.choices);
        const previous = limits.size;
        body.choices.forEach((option, i) => {
          if (i && gap(i + 1)) right -= gap(i + 1) + space;
          const left = right - option.used;
          const available = clearTop(left, right) - bottom;
          if (available < bodyHeight) limits.set(i + 1, available);
          right = left;
        });
        if (limits.size === previous) return body;
      }
    }
    let layout: Plan | undefined;
    if (front) {
      const body = frontBody();
      if (!body) return;
      const header = {
        size: zip.base,
        used: 0,
        step: 0,
        lines: [unitsFor(zip.text, false)],
        compact: false,
        cost: 0,
      };
      layout = { ...body, choices: [header, ...body.choices] };
    } else if (vertical) {
      for (const header of options(zip, width, false).reverse()) {
        const body = plan(1, height - header.used, width, true);
        if (!body) continue;
        const cost = header.cost + body.cost;
        if (!layout || cost < layout.cost)
          layout = {
            choices: [header, ...body.choices],
            used: body.used,
            cost,
          };
      }
    } else {
      layout = plan(0, width, height, false);
    }
    if (!layout) return;
    const { choices, used } = layout;
    const metrics = choices.flatMap((option, i) => {
      const field = fields[i];
      const name = {
        field: field.field,
        base: field.base,
        size: option.size,
        lines: option.lines.map((line) =>
          textOf(line.filter((unit) => !isRole(field, unit.index))),
        ),
      };
      if (!field.title) return [name];
      const role = {
        field: "役職名",
        base: roleBase,
        size: roleSize(option.size),
        lines: [field.title],
      };
      return field.titleStart === 0 ? [role, name] : [name, role];
    });

    function draw(page: PDFPage, x: number, top: number) {
      const horizontalLine = (
        text: string,
        left: number,
        lineTop: number,
        lineSize: number,
        baseline = ascent,
      ) =>
        page.drawText(text, {
          font,
          size: lineSize,
          x: left,
          y: lineTop - baseline * lineSize,
        });
      const header = choices[0];
      const zipWidth = advance(zip.text) * header.size;
      if (frame) {
        // Noto digits are 0.74 em tall; center them inside the printed boxes.
        const baseline =
          -(frame.top + frame.height / 2) * mm - 0.37 * header.size;
        Array.from(normalizeZip(row.郵便番号)).forEach((digit, i) =>
          page.drawText(digit, {
            font,
            size: header.size,
            x:
              (frame.lefts[i] + frame.width / 2) * mm -
              (advance(digit) * header.size) / 2,
            y: baseline,
          }),
        );
      } else if (postcode)
        horizontalLine(
          zip.text,
          (postcode.right * 72) / 25.4 - zipWidth,
          -(postcode.top * 72) / 25.4,
          header.size,
        );
      const middle = x + width / 2;
      const recipientSpan = recipientSpanOf(choices.slice(1));
      // Spend only unused space so sender spacing never changes the chosen lines.
      const extra = choices.map(() => 0);
      let free = (vertical ? width : height) - used;
      if (sender) {
        const em = choices[1].size;
        if (!vertical) {
          extra[1] = Math.min(free, em * 0.43);
          free -= extra[1];
        }
        const requested = fields.map((field, i) => {
          if (i < 2) return 0;
          if (field.field === "建物名・部屋番号") return em * 0.25;
          return gap(i) ? em * 0.8 : 0;
        });
        const ratio = Math.min(
          1,
          free /
            Math.max(
              1,
              requested.reduce((a, b) => a + b, 0),
            ),
        );
        requested.forEach((amount, i) => {
          extra[i] += amount * ratio;
          free -= amount * ratio;
        });
      }
      if (!vertical) {
        let cursor = postcode ? belowZip : top - free / 2;
        const space =
          postcode && !row.姓
            ? Math.min(
                bodyHeight - used,
                Math.max(0, height * 0.55 - used + recipientSpan / 2),
              ) / breaks
            : 0;
        choices.forEach((option, i) => {
          if (postcode && i === 0) {
            return;
          }
          if (!postcode || i > 1)
            cursor -= gap(i) + extra[i] + (gap(i) ? space : 0);
          if (postcode && fields[i].group === 3) {
            const span = option.used - option.step + fullHeight * option.size;
            cursor = Math.min(cursor, nameCenter + span / 2);
          }
          for (const line of option.lines) {
            const lineRuns = runs(line, fields[i], option.size);
            const slack =
              width -
              lineRuns.reduce(
                (width, run) => width + advance(run.text) * run.size,
                0,
              );
            let left =
              x +
              slack *
                (fields[i].group === 3
                  ? 0.63
                  : fields[i].group === 2
                    ? 0.24
                    : 0);
            if (postcode)
              left = frontLeft(fields[i], line, option.size, width - slack);
            if (postcode)
              cursor = Math.min(cursor, clearTop(left, left + width - slack));
            for (const run of lineRuns) {
              horizontalLine(
                run.text,
                left,
                cursor - ascent * (option.size - run.size),
                run.size,
                sender && i === 0 ? 0.86 : ascent,
              );
              left += advance(run.text) * run.size;
            }
            cursor -= option.step;
          }
        });
        return;
      }
      let right = x + width - free * (sender ? 0.5 : 0.34);
      let space = 0;
      if (postcode) ({ right, space } = columnGeometry(choices.slice(1)));
      if (!postcode)
        horizontalLine(
          zip.text,
          Math.max(x, right - zipWidth),
          top,
          header.size,
          sender ? 0.86 : ascent,
        );
      choices.slice(1).forEach((option, offset) => {
        if (!postcode || offset > 0)
          right -=
            gap(offset + 1) + extra[offset + 1] + (gap(offset + 1) ? space : 0);
        for (const line of option.lines) {
          const center = right - option.step / 2;
          right -= option.step;
          const field = fields[offset + 1];
          const cells = line.map(({ text, index }) => {
            const em = isRole(field, index)
              ? roleSize(option.size)
              : option.size;
            return { text, em, cell: cellHeight(text, option.compact) * em };
          });
          const centerName =
            postcode && field.group === 3 && option.lines.length === 1;
          const edge = clearTop(
            center - option.step / 2,
            center + option.step / 2,
          );
          if (centerName && !option.compact) {
            const separators = cells.filter(
              (c) => !c.text.trim() && c.em === option.size,
            );
            const room =
              2 *
                (Math.min(edge, belowZip - sizes.address * 1.5) - nameCenter) -
              cells.reduce((total, c) => total + c.cell, 0);
            for (const c of separators)
              c.cell = Math.min(
                c.em,
                c.cell + Math.max(0, room) / separators.length,
              );
          }
          const spare = Math.max(
            0,
            bodyHeight -
              header.used -
              cells.reduce((sum, item) => sum + item.cell, 0),
          );
          let cursor: number;
          if (postcode) {
            const indent =
              field.field === "住所"
                ? 0
                : field.field === "部署名"
                  ? 2
                  : field.field === "氏名"
                    ? field.title
                      ? 2
                      : row.法人名
                        ? 3
                        : 1.5
                    : 1;
            const addressTop = clearTop(
              middle + radius - choices[1].step / 2,
              middle + radius + choices[1].step / 2,
            );
            // Keep each column inside the bottom margin even on short envelopes.
            cursor = Math.max(
              belowZip - spare,
              Math.min(edge, addressTop - indent * sizes.address),
            );
            if (centerName)
              cursor = Math.min(cursor, nameCenter + (bodyHeight - spare) / 2);
          } else {
            const indent =
              field.group === 3 ? 0.53 : field.group === 2 ? 0.22 : 0;
            const separation = sender
              ? Math.min(spare, choices[1].size * 0.56)
              : 0;
            cursor =
              top - header.used - separation - (spare - separation) * indent;
          }
          for (const { text, em, cell } of cells) {
            const mid = cursor - cell / 2;
            cursor -= cell;
            if (!text.trim()) continue;
            const runSize =
              numeric.test(text) && advance(text) > 0.84
                ? (0.84 / advance(text)) * em
                : em;
            const runWidth = advance(text) * runSize;
            const baseline = (ascent - fullHeight / 2) * runSize;
            if (sideways.test(text)) {
              page.drawText(text, {
                font,
                size: em,
                x: center - baseline,
                y: mid + runWidth / 2,
                rotate: degrees(-90),
              });
            } else {
              const punctuation = /^[、。，．]$/u.test(text) ? em * 0.36 : 0;
              page.drawText(text, {
                font,
                size: runSize,
                x: center - runWidth / 2 + punctuation,
                y: mid - baseline + punctuation,
              });
            }
          }
        }
      });
    }
    return { draw, metrics, cost: layout.cost };
  }
  const normal = compose(!row.姓);
  if (!row.姓 || !row.役職名 || !(row.部署名 || row.法人名)) return normal;
  const name = normal?.metrics.find((m) => m.field === "氏名");
  if (name && name.lines.length === 1 && name.size >= name.base) return normal;
  const moved = compose(true);
  if (!normal || !moved) return moved ?? normal;
  const other = moved.metrics.find((m) => m.field === "氏名")!;
  if (name && (name.lines.length === 1) !== (other.lines.length === 1))
    return other.lines.length === 1 ? moved : normal;
  return moved.cost < normal.cost ? moved : normal;
}
