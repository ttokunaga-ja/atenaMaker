export const papers = {
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  B5: [182, 257],
} as const;

// Dimensions are in mm, envelope, centered front content area, back label.
export const envelopes = {
  長形3号: [120, 235, 90, 140, 45, 90],
  長形4号: [90, 205, 70, 120, 35, 75],
  長形40号: [90, 225, 70, 130, 35, 80],
  洋形長3号: [235, 120, 120, 65, 90, 35],
  洋形2号: [162, 114, 100, 60, 75, 30],
  洋形4号: [235, 105, 120, 55, 85, 30],
  角形2号: [240, 332, 140, 180, 70, 100],
  角形3号: [216, 277, 120, 160, 65, 90],
  角形A4号: [229, 324, 130, 175, 70, 100],
  角形6号: [162, 229, 100, 130, 50, 80],
  角形8号: [119, 197, 85, 110, 45, 70],
} as const;

// Width and height of one insert after folding, in envelope orientation.
const frontLabels = {
  長形3号: [99, 210],
  長形4号: [257 / 3, 182],
  長形40号: [74.25, 210],
  洋形長3号: [210, 99],
  洋形2号: [148, 105],
  洋形4号: [210, 99],
  角形2号: papers.A4,
  角形3号: papers.B5,
  角形A4号: papers.A4,
  角形6号: papers.A5,
  角形8号: [257 / 3, 182],
} as const satisfies Record<keyof typeof envelopes, readonly [number, number]>;

export type Settings = {
  edge: boolean;
  paper: keyof typeof papers;
  envelope: keyof typeof envelopes;
  vertical: boolean;
  back: boolean;
  lines: boolean;
  font: "sans" | "serif";
  size: number;
};
export const defaults: Settings = {
  edge: true,
  paper: "A4",
  envelope: "長形3号",
  vertical: true,
  back: false,
  lines: true,
  font: "sans",
  size: 20,
};
export function sheetFor(settings: Settings) {
  const { paper, envelope, back, vertical } = settings;
  const [paperWidth, paperHeight] = papers[paper];
  const [envelopeWidth, envelopeHeight, fw, fh, bw, bh] = envelopes[envelope];
  const landscape = envelopeWidth > envelopeHeight;
  const [labelWidth, labelHeight] = back ? [bw, bh] : frontLabels[envelope];
  const left = back ? 8 : (envelopeWidth - labelWidth) / 2;
  const top = back
    ? envelopeHeight - bh - (landscape ? 5 : 10)
    : (envelopeHeight - labelHeight) / 2;
  const margin = settings.edge ? 0 : 16;
  const columns = Math.floor((paperWidth - margin) / labelWidth);
  const rows = Math.floor((paperHeight - margin) / labelHeight);
  const faces = columns * rows;
  const order = Array.from({ length: faces }, (_, i) => i);
  const slots =
    settings.edge && faces
      ? [...new Set([0, columns - 1, faces - columns, faces - 1, ...order])]
      : order;
  return {
    slots,
    edge: settings.edge,
    paperWidth,
    paperHeight,
    envelope,
    envelopeWidth,
    envelopeHeight,
    contentWidth: back ? bw : fw,
    contentHeight: back ? bh : fh,
    labelWidth,
    labelHeight,
    back,
    vertical,
    left,
    top,
    columns,
    rows,
    faces,
    originX: (paperWidth - columns * labelWidth) / 2,
    originY: (paperHeight - rows * labelHeight) / 2,
  };
}
export type Sheet = ReturnType<typeof sheetFor>;

export function labelSize(sheet: Sheet) {
  return (
    [sheet.labelWidth, sheet.labelHeight]
      .map((v) => Number(v.toFixed(2)))
      .join(" × ") + " mm"
  );
}

// The last column and row absorb the gap before them, leaving two factory edges at each corner.
export function slotAt(s: Sheet, slot: number) {
  const index = s.slots[slot];
  const col = index % s.columns,
    row = Math.floor(index / s.columns);
  return {
    x:
      s.edge && col > 0 && col === s.columns - 1
        ? s.paperWidth - s.labelWidth
        : (s.edge ? 0 : s.originX) + col * s.labelWidth,
    y:
      s.edge && row > 0 && row === s.rows - 1
        ? s.paperHeight - s.labelHeight
        : (s.edge ? 0 : s.originY) + row * s.labelHeight,
  };
}

export function cutPositions(s: Sheet, count: number) {
  const xs = new Set<number>(),
    ys = new Set<number>();
  for (let i = 0; i < count; i++) {
    const { x, y } = slotAt(s, i);
    for (const v of [x, x + s.labelWidth])
      if (v > 0 && v < s.paperWidth) xs.add(v);
    for (const v of [y, y + s.labelHeight])
      if (v > 0 && v < s.paperHeight) ys.add(v);
  }
  return { x: [...xs].sort((a, b) => a - b), y: [...ys].sort((a, b) => a - b) };
}
