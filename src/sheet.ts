import { pack, boundaries } from "./packing";
export const stamp = { inset: 5, width: 22, height: 25 };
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

// Japan Post postcode frame in mm, measured from inside the printed lines.
const frames = {
  standard: {
    top: 12,
    right: 8,
    width: 5.7,
    height: 8,
    starts: [0, 7, 14, 21.6, 28.4, 35.2, 42],
    points: 16,
  },
  large: {
    top: 18,
    right: 18,
    width: 10,
    height: 13.5,
    starts: [0, 12, 24, 37, 49, 61, 73],
    points: 22,
  },
};

export type Settings = {
  direct: boolean;
  frame: boolean;
  rotate: boolean;
  offsetX: number;
  offsetY: number;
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
  direct: false,
  frame: false,
  rotate: false,
  offsetX: 0,
  offsetY: 0,
  edge: true,
  paper: "A4",
  envelope: "長形3号",
  vertical: true,
  back: false,
  lines: true,
  font: "sans",
  size: 24,
};
export const standardSizes = {
  zip: 14,
  address: 16,
  building: 14,
  company: 18,
  department: 15,
  role: 12,
  name: 24,
};
const mediumSizes = {
  zip: 16,
  address: 20,
  building: 18,
  company: 24,
  department: 19,
  role: 16,
  name: 32,
};
const largeSizes = {
  zip: 18,
  address: 24,
  building: 21,
  company: 28,
  department: 22,
  role: 18,
  name: 38,
};

export function namePoints(points: number, sizes: typeof standardSizes) {
  return Math.round(((points * sizes.name) / standardSizes.name) * 2) / 2;
}

export function sheetFor(settings: Settings) {
  const { paper, envelope, back, vertical, direct } = settings;
  const dimensions = envelopes[envelope];
  const framed = direct && settings.frame;
  // Frames on western envelopes are laid out for upright use, clear of the stamp.
  const upright = framed && dimensions[0] > dimensions[1];
  const [envelopeWidth, envelopeHeight, fw, fh, bw, bh] = upright
    ? [1, 0, 3, 2, 5, 4].map((i) => dimensions[i])
    : dimensions;
  const [paperWidth, paperHeight] = direct
    ? [envelopeWidth, envelopeHeight]
    : papers[paper];
  const large =
    Math.min(envelopeWidth, envelopeHeight) > 120 ||
    Math.max(envelopeWidth, envelopeHeight) > 235;
  const baseSizes = back
    ? standardSizes
    : envelope === "角形2号" || envelope === "角形A4号"
      ? largeSizes
      : envelope === "角形3号"
        ? mediumSizes
        : standardSizes;
  const landscape = envelopeWidth > envelopeHeight;
  const frame =
    framed && !back ? frames[large ? "large" : "standard"] : undefined;
  const sizes = frame ? { ...baseSizes, zip: frame.points } : baseSizes;
  const [labelWidth, labelHeight] = back
    ? [bw, bh]
    : direct
      ? [envelopeWidth, envelopeHeight]
      : frontLabels[envelope];
  const left = back ? 8 : (envelopeWidth - labelWidth) / 2;
  const top = back
    ? envelopeHeight - bh - (landscape ? 5 : 10)
    : (envelopeHeight - labelHeight) / 2;
  // Convert envelope margins to coordinates on the centered insert (mm).
  const cancellation = landscape
    ? { width: 70, height: 35 }
    : { width: 35, height: 70 };
  const rightMargin = landscape ? cancellation.width + 5 : 8;
  const bodyTop = back
    ? 2
    : Math.max((labelHeight - fh) / 2 + 4, cancellation.height - top);
  const slots = direct
    ? [
        {
          x: left,
          y: top,
          width: labelWidth,
          height: labelHeight,
          rotated: false,
        },
      ]
    : pack(paperWidth, paperHeight, labelWidth, labelHeight, settings.edge);
  return {
    slots,
    direct,
    rotate: direct && settings.rotate,
    upright,
    edge: settings.edge,
    safe: direct ? 8 : 5,
    paperWidth,
    paperHeight,
    envelope,
    envelopeWidth,
    envelopeHeight,
    postcode: back
      ? undefined
      : {
          right: labelWidth - Math.max(5, rightMargin - left),
          top: Math.max(5, 12 - top),
          frame: frame && {
            top: frame.top,
            width: frame.width,
            height: frame.height,
            lefts: frame.starts.map(
              (start) =>
                envelopeWidth -
                frame.right -
                frame.starts[6] -
                frame.width +
                start,
            ),
          },
        },
    sizes,
    addressInset: direct
      ? large
        ? 24
        : 15
      : envelope === "角形2号" || envelope === "角形A4号"
        ? 14
        : envelope === "角形3号"
          ? 13
          : Math.max(10, 15 - left),
    bodyTop,
    cancellation,
    contentWidth: back ? bw : fw,
    contentHeight: back ? bh : fh,
    labelWidth,
    labelHeight,
    back,
    vertical,
    left,
    top,
    faces: slots.length,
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

export function cutPositions(s: Sheet, count: number) {
  const slots = s.slots.slice(0, count);
  return {
    x: boundaries(slots, s.paperWidth, true),
    y: boundaries(slots, s.paperHeight, false),
  };
}
