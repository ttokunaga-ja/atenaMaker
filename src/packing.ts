import special from "./packing.json";

export type Slot = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
};
const patterns: Record<string, (number | boolean)[][]> = special;

// Integer units keep thirds of B5 and quarters of A4 exact at paper edges.
export function pack(
  paperWidth: number,
  paperHeight: number,
  labelWidth: number,
  labelHeight: number,
  edge: boolean,
) {
  const margin = edge ? 0 : 16;
  const w = (paperWidth - margin) * 12,
    h = (paperHeight - margin) * 12;
  const a = Math.round(labelWidth * 12),
    b = Math.round(labelHeight * 12);
  const slots: Slot[] = [];
  function add(x: number, y: number, rotated: boolean) {
    slots.push({
      x: x / 12,
      y: y / 12,
      width: rotated ? labelHeight : labelWidth,
      height: rotated ? labelWidth : labelHeight,
      rotated,
    });
  }
  // Only layouts that beat both strip directions need a precomputed pattern.
  const pattern = patterns[`${w / 12}x${h / 12}/${labelWidth}x${labelHeight}`];
  if (pattern) {
    for (const [x, y, r] of pattern)
      add(Number(x) * 12, Number(y) * 12, Boolean(r));
  } else {
    let best = 0,
      mixed = false,
      plan = () => {};
    for (const transpose of [false, true]) {
      const [width, height] = transpose ? [h, w] : [w, h];
      const normal = Math.floor(width / a),
        turned = Math.floor(width / b);
      for (let i = normal ? Math.floor(height / b) : 0; i >= 0; i--) {
        const j = turned ? Math.floor((height - i * b) / a) : 0;
        const count = i * normal + j * turned;
        const both = i > 0 && j > 0;
        if (count < best || (count === best && (!mixed || both))) continue;
        mixed = both;
        best = count;
        plan = () => {
          for (let row = 0; row < i + j; row++) {
            const rotate = row >= i;
            const cols = rotate ? turned : normal;
            const dx = rotate ? b : a,
              dy = rotate ? a : b;
            const y =
              edge && row > 0 && row === i + j - 1
                ? height - dy
                : rotate
                  ? i * b + (row - i) * a
                  : row * b;
            for (let col = 0; col < cols; col++) {
              const x =
                edge && col > 0 && col === cols - 1 ? width - dx : col * dx;
              if (transpose) add(y, x, !rotate);
              else add(x, y, rotate);
            }
          }
        };
      }
    }
    plan();
  }
  if (!slots.length) return slots;
  if (!edge) {
    const dx = (paperWidth - Math.max(...slots.map((r) => r.x + r.width))) / 2;
    const dy =
      (paperHeight - Math.max(...slots.map((r) => r.y + r.height))) / 2;
    for (const r of slots) {
      r.x += dx;
      r.y += dy;
    }
  } else {
    const edges = (r: Slot) =>
      Number(r.x === 0 || Math.abs(r.x + r.width - paperWidth) < 1e-7) +
      Number(r.y === 0 || Math.abs(r.y + r.height - paperHeight) < 1e-7);
    slots.sort((l, r) => edges(r) - edges(l) || l.y - r.y || l.x - r.x);
  }
  return slots;
}

type Segment = { at: number; from: number; to: number };
export function boundaries(slots: Slot[], limit: number, vertical: boolean) {
  const segments: Segment[] = [];
  const round = (v: number) => Math.round(v * 24) / 24;
  for (const { x, y, width, height } of slots) {
    const [start, size, from, length] = vertical
      ? [x, width, y, height]
      : [y, height, x, width];
    for (const at of [round(start), round(start + size)])
      if (at > 0 && at < limit)
        segments.push({ at, from: round(from), to: round(from + length) });
  }
  const lines: Segment[] = [];
  for (const segment of segments.sort(
    (a, b) => a.at - b.at || a.from - b.from,
  )) {
    const last = lines.at(-1);
    // Join collinear cuts across waste only, never through another label.
    if (
      last?.at === segment.at &&
      (last.to >= segment.from ||
        !slots.some((r) => {
          const [start, size, from, length] = vertical
            ? [r.x, r.width, r.y, r.height]
            : [r.y, r.height, r.x, r.width];
          return (
            round(start) < segment.at &&
            round(start + size) > segment.at &&
            round(from) < segment.from &&
            round(from + length) > last.to
          );
        }))
    )
      last.to = Math.max(last.to, segment.to);
    else lines.push(segment);
  }
  return lines;
}
