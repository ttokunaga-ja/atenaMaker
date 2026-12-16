export const papers = {
  A3: [297, 420],
  A4: [210, 297],
  A5: [148, 210],
  B5: [182, 257],
} as const;

// Dimensions are in mm, measured with the envelope facing the reader.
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

export type Settings = {
  paper: keyof typeof papers;
  envelope: keyof typeof envelopes;
  vertical: boolean;
  back: boolean;
  zipFrame: boolean;
  lines: boolean;
  font: "sans" | "serif";
  size: number;
};
export const defaults: Settings = {
  paper: "A4",
  envelope: "長形3号",
  vertical: true,
  back: false,
  zipFrame: true,
  lines: true,
  font: "sans",
  size: 20,
};
export function sheetFor(settings: Settings) {
  const { paper, envelope, back, vertical } = settings;
  const [paperWidth, paperHeight] = papers[paper];
  const [envelopeWidth, envelopeHeight, fw, fh, bw, bh] = envelopes[envelope];
  const landscape = envelopeWidth > envelopeHeight;
  const labelWidth = back ? bw : fw;
  const labelHeight = back ? bh : fh;
  const left = back
    ? landscape
      ? envelopeWidth - labelWidth - 8
      : 8
    : (envelopeWidth - labelWidth) / 2;
  const top = back
    ? envelopeHeight - labelHeight - (landscape ? 5 : 10)
    : (envelopeHeight - labelHeight) / 2;
  const columns = Math.floor((paperWidth - 16) / labelWidth);
  const rows = Math.floor((paperHeight - 16) / labelHeight);
  return {
    paperWidth,
    paperHeight,
    envelope,
    envelopeWidth,
    envelopeHeight,
    labelWidth,
    labelHeight,
    back,
    vertical,
    left,
    top,
    zipFrame: !landscape && !back && settings.zipFrame,
    columns,
    rows,
    faces: columns * rows,
    originX: (paperWidth - columns * labelWidth) / 2,
    originY: (paperHeight - rows * labelHeight) / 2,
  };
}
export type Sheet = ReturnType<typeof sheetFor>;
