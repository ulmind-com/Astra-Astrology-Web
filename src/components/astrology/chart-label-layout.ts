/**
 * Where to draw planet labels inside one house (or sign box) of a Kundli chart.
 *
 * Every chart draws in a 400 x 400 SVG box that the page shrinks to fit, often
 * to ~300px on a phone. Labels therefore start large and only shrink, or wrap
 * onto more rows, when a crowded house needs it, and they never cross the
 * house's own lines or the sign number in its corner.
 *
 * Pure and deterministic: the server render and the browser render agree, so
 * there is no hydration mismatch. The App keeps a copy in
 * `src/components/astro/chart-label-layout.ts`: change both together.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface LabelInput {
  key: string;
  code: string;
  retro: boolean;
  degree: string;
}

export interface PlacedLabel {
  key: string;
  /** Centre of the label, for textAnchor="middle" and dominantBaseline="central". */
  x: number;
  y: number;
}

export interface LabelLayout {
  fontSize: number;
  degreeFontSize: number;
  labels: PlacedLabel[];
}

export interface HouseShape {
  /** Convex outline of the house, in chart units. */
  polygon: Point[];
  /** Where a single label would sit best; rows gather around it. */
  anchor: Point;
  /** Areas labels must stay out of: the sign number, the Lagna mark. */
  avoid: Rect[];
}

export const MAX_FONT = 16;
export const MIN_FONT = 9;
const FONT_STEP = 0.5;
const LINE_HEIGHT = 1.4;
/** Text extent around its centre line, in em: the raised degree on top, the descender below. */
const GLYPH_TOP = 0.8;
const GLYPH_BOTTOM = 0.5;
const GAP = 0.3;
/** Clearance from the house's lines, in chart units. */
const EDGE_PAD = 5;
/** Clearance above and below a block, for the raised degree. */
const VERTICAL_PAD = 4;
const RETRO_MARK = "®";

export const degreeFont = (fontSize: number) => Math.round(fontSize * 0.7 * 10) / 10;
/** How far the degree is raised above the planet code. */
export const degreeRise = (fontSize: number) => -Math.round(fontSize * 0.35 * 10) / 10;

/** Whole degrees within the sign, as charts show them: 15.37 -> "15". */
export function formatChartDegree(degree: unknown): string {
  const value = typeof degree === "number" ? degree : Number(degree);
  if (!Number.isFinite(value)) return "";
  const whole = Math.floor(Math.min(Math.max(value, 0), 29.999));
  return String(whole);
}

// Conservative glyph widths (em) for the bold chart font, so an estimate never
// comes out narrower than the drawn text.
const charWidth = (ch: string, size: number) => {
  if (/[0-9]/.test(ch)) return 0.64 * size;
  if (/[A-Z]/.test(ch)) return 0.74 * size;
  if (/[a-z]/.test(ch)) return 0.64 * size;
  if (ch.charCodeAt(0) < 128) return 0.5 * size;
  return 0.9 * size;
};

const textWidth = (text: string, size: number) =>
  Array.from(text).reduce((sum, ch) => sum + charWidth(ch, size), 0);

export function labelWidth(label: LabelInput, fontSize: number): number {
  const small = degreeFont(fontSize);
  let width = textWidth(label.code, fontSize);
  if (label.retro) width += 0.9 * small;
  if (label.degree) width += 1 + textWidth(label.degree, small);
  return width;
}

/** The x-range of a convex polygon along a horizontal line, or null if it misses. */
export function spanAt(polygon: Point[], y: number): [number, number] | null {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    if ((y < Math.min(a.y, b.y)) || (y > Math.max(a.y, b.y))) continue;
    if (a.y === b.y) {
      lo = Math.min(lo, a.x, b.x);
      hi = Math.max(hi, a.x, b.x);
      continue;
    }
    const x = a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y);
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  return lo <= hi ? [lo, hi] : null;
}

/**
 * The widest clear stretch a row of text can use between yTop and yBottom.
 * For a convex house the slices at the two edges bound every slice between.
 */
function rowSpan(shape: HouseShape, yTop: number, yBottom: number): [number, number] | null {
  const top = spanAt(shape.polygon, yTop);
  const bottom = spanAt(shape.polygon, yBottom);
  if (!top || !bottom) return null;

  let pieces: [number, number][] = [
    [Math.max(top[0], bottom[0]) + EDGE_PAD, Math.min(top[1], bottom[1]) - EDGE_PAD],
  ];
  for (const r of shape.avoid) {
    if (r.y1 <= yTop || r.y0 >= yBottom) continue;
    const next: [number, number][] = [];
    for (const [s0, s1] of pieces) {
      if (r.x1 <= s0 || r.x0 >= s1) {
        next.push([s0, s1]);
        continue;
      }
      if (r.x0 > s0) next.push([s0, r.x0 - 2]);
      if (r.x1 < s1) next.push([r.x1 + 2, s1]);
    }
    pieces = next;
  }

  let best: [number, number] | null = null;
  for (const p of pieces) {
    if (p[1] - p[0] <= 0) continue;
    if (!best || p[1] - p[0] > best[1] - best[0]) best = p;
  }
  return best;
}

/** n labels split over r rows as evenly as possible; the longer rows first or last. */
function rowSizes(n: number, rows: number, longFirst: boolean): number[] {
  const base = Math.floor(n / rows);
  const extra = n % rows;
  return Array.from({ length: rows }, (_, i) =>
    base + ((longFirst ? i < extra : i >= rows - extra) ? 1 : 0),
  );
}

function tryPlace(
  shape: HouseShape,
  labels: LabelInput[],
  fontSize: number,
  sizes: number[],
  centreY: number,
): PlacedLabel[] | null {
  const lineHeight = fontSize * LINE_HEIGHT;
  const gap = fontSize * GAP;
  const top = centreY - (sizes.length * lineHeight) / 2;
  const placed: PlacedLabel[] = [];
  let index = 0;

  for (let row = 0; row < sizes.length; row++) {
    const yTop = top + row * lineHeight;
    const y = yTop + lineHeight / 2;
    // The drawn text: the raised degree reaches GLYPH_TOP above the centre line.
    const span = rowSpan(shape, y - GLYPH_TOP * fontSize, y + GLYPH_BOTTOM * fontSize);
    if (!span) return null;

    const rowLabels = labels.slice(index, index + sizes[row]);
    index += sizes[row];
    const widths = rowLabels.map((l) => labelWidth(l, fontSize));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (rowLabels.length - 1);
    if (total > span[1] - span[0]) return null;

    let x = Math.min(Math.max(shape.anchor.x - total / 2, span[0]), span[1] - total);
    rowLabels.forEach((label, i) => {
      placed.push({ key: label.key, x: x + widths[i] / 2, y });
      x += widths[i] + gap;
    });
  }
  return placed;
}

export function layoutHouseLabels(shape: HouseShape, labels: LabelInput[]): LabelLayout {
  if (labels.length === 0) {
    return { fontSize: MAX_FONT, degreeFontSize: degreeFont(MAX_FONT), labels: [] };
  }

  const ys = shape.polygon.map((p) => p.y);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);

  for (let fontSize = MAX_FONT; fontSize >= MIN_FONT; fontSize -= FONT_STEP) {
    const lineHeight = fontSize * LINE_HEIGHT;
    for (let rows = 1; rows <= labels.length; rows++) {
      const height = rows * lineHeight;
      if (height > yMax - yMin - 2 * VERTICAL_PAD) break;

      // Block centres nearest the anchor first, one unit apart.
      const lowest = yMin + VERTICAL_PAD + height / 2;
      const highest = yMax - VERTICAL_PAD - height / 2;
      const start = Math.min(Math.max(shape.anchor.y, lowest), highest);
      const centres = [start];
      for (let d = 1; start - d >= lowest || start + d <= highest; d++) {
        if (start - d >= lowest) centres.push(start - d);
        if (start + d <= highest) centres.push(start + d);
      }

      for (const longFirst of [true, false]) {
        const sizes = rowSizes(labels.length, rows, longFirst);
        for (const centreY of centres) {
          const placed = tryPlace(shape, labels, fontSize, sizes, centreY);
          if (placed) {
            return { fontSize, degreeFontSize: degreeFont(fontSize), labels: placed };
          }
        }
        if (labels.length % rows === 0) break; // both splits are the same
      }
    }
  }

  // Nothing fits even at the smallest size: stack at the anchor rather than drop a planet.
  const lineHeight = MIN_FONT * LINE_HEIGHT;
  const top = shape.anchor.y - (labels.length * lineHeight) / 2;
  return {
    fontSize: MIN_FONT,
    degreeFontSize: degreeFont(MIN_FONT),
    labels: labels.map((l, i) => ({
      key: l.key,
      x: shape.anchor.x,
      y: top + i * lineHeight + lineHeight / 2,
    })),
  };
}

// ---------------------------------------------------------------- North Indian geometry

const C = 200; // centre of the chart
const Q = 102; // quarter points where the diagonals meet the inner diamond
const T = 298;
const LO = 4; // outer border
const HI = 396;

const P = (x: number, y: number): Point => ({ x, y });

/** Houses 1-12 of the North Indian chart, anticlockwise from the top diamond. */
export const NORTH_HOUSE_POLYGONS: Record<number, Point[]> = {
  1: [P(C, LO), P(T, Q), P(C, C), P(Q, Q)],
  2: [P(LO, LO), P(C, LO), P(Q, Q)],
  3: [P(LO, LO), P(Q, Q), P(LO, C)],
  4: [P(LO, C), P(Q, Q), P(C, C), P(Q, T)],
  5: [P(LO, C), P(Q, T), P(LO, HI)],
  6: [P(LO, HI), P(Q, T), P(C, HI)],
  7: [P(C, HI), P(Q, T), P(C, C), P(T, T)],
  8: [P(C, HI), P(T, T), P(HI, HI)],
  9: [P(HI, HI), P(T, T), P(HI, C)],
  10: [P(HI, C), P(T, T), P(C, C), P(T, Q)],
  11: [P(HI, C), P(T, Q), P(HI, LO)],
  12: [P(HI, LO), P(T, Q), P(C, LO)],
};

/** The corner of each house that points to the chart's centre. */
const NORTH_INNER_CORNER: Record<number, Point> = {
  1: P(C, C), 4: P(C, C), 7: P(C, C), 10: P(C, C),
  2: P(Q, Q), 3: P(Q, Q),
  5: P(Q, T), 6: P(Q, T),
  8: P(T, T), 9: P(T, T),
  11: P(T, Q), 12: P(T, Q),
};

const centroid = (poly: Point[]): Point => ({
  x: poly.reduce((s, p) => s + p.x, 0) / poly.length,
  y: poly.reduce((s, p) => s + p.y, 0) / poly.length,
});

export const NORTH_SIGN_FONT = 15;
const SIGN_INSET = 26;

/** Sign number position: inside the house, just off its inner corner. */
export function northSignPosition(house: number): Point {
  const corner = NORTH_INNER_CORNER[house];
  const middle = centroid(NORTH_HOUSE_POLYGONS[house]);
  const dx = middle.x - corner.x;
  const dy = middle.y - corner.y;
  const length = Math.hypot(dx, dy) || 1;
  return {
    x: Math.round(corner.x + (dx / length) * SIGN_INSET),
    y: Math.round(corner.y + (dy / length) * SIGN_INSET),
  };
}

export function northHouseShape(house: number): HouseShape {
  const polygon = NORTH_HOUSE_POLYGONS[house];
  const sign = northSignPosition(house);
  const middle = centroid(polygon);
  // Diamonds: labels gather between the outer tip and the sign number.
  // Triangles: around the middle of the triangle.
  const isDiamond = polygon.length === 4;
  const anchor = isDiamond
    ? P(Math.round((middle.x * 2 + sign.x) / 3), Math.round((middle.y * 2 + sign.y) / 3))
    : P(Math.round(middle.x), Math.round(middle.y));
  return {
    polygon,
    anchor,
    avoid: [{ x0: sign.x - 12, x1: sign.x + 12, y0: sign.y - 10, y1: sign.y + 10 }],
  };
}

// ---------------------------------------------------------------- East Indian geometry

export const EAST_SIGN_FONT = 13;

const E1 = 133; // the 3 x 3 grid lines
const E2 = 267;

/**
 * The twelve signs of the East Indian (Bengali) chart. The signs are fixed:
 * Aries in the top middle box, then anticlockwise. Each corner box is split by
 * its diagonal into two triangles.
 */
export const EAST_SIGN_POLYGONS: Record<number, Point[]> = {
  1: [P(E1, LO), P(E2, LO), P(E2, E1), P(E1, E1)],
  2: [P(LO, LO), P(E1, LO), P(E1, E1)],
  3: [P(LO, LO), P(E1, E1), P(LO, E1)],
  4: [P(LO, E1), P(E1, E1), P(E1, E2), P(LO, E2)],
  5: [P(LO, E2), P(E1, E2), P(LO, HI)],
  6: [P(E1, E2), P(E1, HI), P(LO, HI)],
  7: [P(E1, E2), P(E2, E2), P(E2, HI), P(E1, HI)],
  8: [P(E2, E2), P(HI, HI), P(E2, HI)],
  9: [P(E2, E2), P(HI, E2), P(HI, HI)],
  10: [P(E2, E1), P(HI, E1), P(HI, E2), P(E2, E2)],
  11: [P(HI, LO), P(HI, E1), P(E2, E1)],
  12: [P(E2, LO), P(HI, LO), P(E2, E1)],
};

/** Grid lines of the East Indian chart, as [x1, y1, x2, y2]. */
export const EAST_LINES: [number, number, number, number][] = [
  [E1, LO, E1, HI], [E2, LO, E2, HI], [LO, E1, HI, E1], [LO, E2, HI, E2],
  [LO, LO, E1, E1], [HI, LO, E2, E1], [LO, HI, E1, E2], [HI, HI, E2, E2],
];

/** Sign number position: the square corner of a triangle, the top-left of a box. */
export function eastSignPosition(sign: number): Point {
  const polygon = EAST_SIGN_POLYGONS[sign];
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  const middle = centroid(polygon);
  if (polygon.length === 4) return P(Math.min(...xs) + 14, Math.min(...ys) + 14);
  // The right angle is the corner where a triangle's two straight sides meet.
  const corner = polygon.find(
    (p) => polygon.some((q) => q !== p && q.x === p.x) && polygon.some((q) => q !== p && q.y === p.y),
  )!;
  return P(corner.x + 14 * Math.sign(middle.x - corner.x), corner.y + 13 * Math.sign(middle.y - corner.y));
}

export function eastSignShape(sign: number): HouseShape {
  const polygon = EAST_SIGN_POLYGONS[sign];
  const middle = centroid(polygon);
  const number = eastSignPosition(sign);
  return {
    polygon,
    anchor: P(Math.round(middle.x), Math.round(middle.y)),
    avoid: [{ x0: number.x - 11, x1: number.x + 11, y0: number.y - 9, y1: number.y + 9 }],
  };
}

// ---------------------------------------------------------------- South Indian geometry

export const SOUTH_SIGN_FONT = 13;

/** One 100 x 100 sign box with its number (and the Lagna mark) in the top-left corner. */
export function southBoxShape(col: number, row: number, isAscSign: boolean): HouseShape {
  const bx = col * 100;
  const by = row * 100;
  // Sign number at the top-left; in the Lagna box the Lagna line takes the corner
  // and the number and "Asc" sit to its right.
  const avoid: Rect[] = isAscSign
    ? [
        { x0: bx, x1: bx + 36, y0: by, y1: by + 36 },
        { x0: bx + 32, x1: bx + 90, y0: by, y1: by + 22 },
      ]
    : [{ x0: bx, x1: bx + 26, y0: by, y1: by + 22 }];
  return {
    polygon: [P(bx + 4, by + 4), P(bx + 96, by + 4), P(bx + 96, by + 96), P(bx + 4, by + 96)],
    anchor: P(bx + 50, by + 58),
    avoid,
  };
}

export const RETROGRADE_MARK = RETRO_MARK;
