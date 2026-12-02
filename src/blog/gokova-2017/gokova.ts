/**
 * The arithmetic behind the Gökova post: positions, the Beaufort scale, the briefing's reefing rule,
 * its rules of thumb for anchoring stern-to with a line ashore, and a little geometry for drawing
 * the plan on a small-scale chart.
 */
import type { Pt } from '../../lib/chart';

/** Degrees, minutes and seconds, as the briefing writes its positions, to decimal degrees. */
export function dms(deg: number, min: number, sec = 0): number {
  return deg + min / 60 + sec / 3600;
}

/* ---------- wind ---------- */

/** The upper end (exclusive) of each Beaufort force, in knots (WMO). */
const BEAUFORT_UPPER = [1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64, Infinity];
const BEAUFORT_NAME = [
  'Calm',
  'Light air',
  'Light breeze',
  'Gentle breeze',
  'Moderate breeze',
  'Fresh breeze',
  'Strong breeze',
  'Near gale',
  'Gale',
  'Strong gale',
  'Storm',
  'Violent storm',
  'Hurricane force',
];

/** The Beaufort force of a wind speed in knots. */
export function beaufort(knots: number): { force: number; name: string } {
  const force = BEAUFORT_UPPER.findIndex((upper) => knots < upper);
  return { force, name: BEAUFORT_NAME[force] };
}

/** The wind speeds of a Beaufort force, in whole knots: Force 4 is 11–16. */
export function forceRange(force: number): [number, number] {
  return [force === 0 ? 0 : BEAUFORT_UPPER[force - 1], BEAUFORT_UPPER[force] - 1];
}

/** 1 knot = 1.852 km/h. */
export const kmh = (knots: number) => knots * 1.852;

/** The briefing's rule: the first reef once the wind is over 15 knots, the second once it is over 20. */
export function reefFor(knots: number): 0 | 1 | 2 {
  return knots > 20 ? 2 : knots > 15 ? 1 : 0;
}

/* ---------- the Gökova day ---------- */

/** Minutes after midnight as a clock reads them: 14:05. */
export function clock(minutes: number): string {
  const m = Math.round(minutes);
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** The part of the day a moment falls in: the last one to have started. */
export function phaseAt<T extends { from: number }>(phases: T[], minutes: number): T {
  return [...phases].reverse().find((p) => minutes >= p.from) ?? phases[0];
}

const H = 60;
/**
 * The afternoon wind as the briefing describes it, as a sketch from 0 (none) to 1 (Force 4–5): it
 * starts around noon, builds, and dies away in the evening, gone by sunset. Not a measurement.
 */
export function afternoonWind(minutes: number): number {
  const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
  if (minutes <= 12 * H || minutes >= 20.5 * H) return 0;
  if (minutes < 15 * H) return ease((minutes - 12 * H) / (3 * H));
  if (minutes <= 18 * H) return 1;
  return 1 - ease((minutes - 18 * H) / (2.5 * H));
}

/* ---------- stern-to, with a line ashore ---------- */

export interface SternToInput {
  /** how far off the shore the stern will lie (m) */
  shore: number;
  /** the boat's length (m) */
  length: number;
  /** the depth where the anchor goes (m) */
  depth: number;
  /** the chain aboard (m) */
  chain: number;
  /** the stern line (m) */
  line: number;
}

export interface SternToPlan {
  /** where the anchor should bite, from the shore: four boat lengths beyond the stern (m) */
  anchorAt: number;
  /** where to start going astern, from the shore: two or three boat lengths beyond the anchor (m) */
  startAstern: [number, number];
  /** chain to lay: at least five times the depth, six or seven better (m) */
  chainMin: number;
  chainBetter: [number, number];
  /** whether the chain aboard gives five times the depth */
  chainEnough: boolean;
  /** the deepest water the chain aboard allows, at five times the depth (m) */
  deepest: number;
  /** whether the stern line reaches the shore */
  lineReaches: boolean;
}

/** The briefing's rules of thumb for anchoring stern-to with a line ashore. */
export function sternTo({ shore, length, depth, chain, line }: SternToInput): SternToPlan {
  const anchorAt = shore + 4 * length;
  return {
    anchorAt,
    startAstern: [anchorAt + 2 * length, anchorAt + 3 * length],
    chainMin: 5 * depth,
    chainBetter: [6 * depth, 7 * depth],
    chainEnough: chain >= 5 * depth,
    deepest: chain / 5,
    lineReaches: shore <= line,
  };
}

/* ---------- miles between places ---------- */

/**
 * Looks up the miles between two places in a triangular table, where row i holds the distances
 * from place i to places 0 … i−1.
 */
export function milesBetween(rows: number[][], a: number, b: number): number {
  if (a === b) return 0;
  const [hi, lo] = a > b ? [a, b] : [b, a];
  const miles = rows[hi]?.[lo];
  if (miles === undefined) throw new Error(`No distance between places ${a} and ${b}`);
  return miles;
}

/* ---------- drawing on a small-scale chart ---------- */

export type Ring = Pt[];

/** The rings of an SVG path made of M…L…Z (as the chart builders write them). */
export function parseRings(d: string): Ring[] {
  return d
    .split('M')
    .filter((s) => s.trim())
    .map((s) =>
      s
        .replace(/Z\s*$/, '')
        .split('L')
        .map((xy) => {
          const [x, y] = xy.split(',').map(Number);
          return { x, y };
        }),
    );
}

/** Whether a point is inside a ring. */
function insideRing(p: Pt, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/**
 * Whether a point is on land: inside any of the rings. The land and the minor islands come from two
 * sets of data that overlap in places, so an island can be drawn twice; and the land has no lakes.
 */
export function onLand(p: Pt, rings: Ring[]): boolean {
  return rings.some((ring) => insideRing(p, ring));
}

/** The nearest point on the coastline. */
export function nearestCoast(p: Pt, rings: Ring[]): Pt {
  let best = { x: p.x, y: p.y };
  let bestD = Infinity;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j];
      const b = ring[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy || 1e-9;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
      const q = { x: a.x + t * dx, y: a.y + t * dy };
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = q;
      }
    }
  }
  return best;
}

/**
 * Where to draw a bay on a coastline too coarse to show it: the position itself if it is in the
 * water, otherwise just off the nearest bit of coast, `clearance` chart units out.
 */
export function inTheWater(p: Pt, rings: Ring[], clearance = 1.5): Pt {
  if (!onLand(p, rings)) return p;
  const c = nearestCoast(p, rings);
  const len = Math.hypot(c.x - p.x, c.y - p.y) || 1;
  const ux = (c.x - p.x) / len;
  const uy = (c.y - p.y) / len;
  for (let k = 1; k <= 20; k++) {
    const q = { x: c.x + ux * clearance * k * 0.5, y: c.y + uy * clearance * k * 0.5 };
    if (!onLand(q, rings)) return k === 1 ? { x: c.x + ux * clearance, y: c.y + uy * clearance } : q;
  }
  return c;
}

/** Points every `step` chart units along a line of straight segments, for checking where it goes. */
export function along(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  if (pts.length) out.push(pts[pts.length - 1]);
  return out;
}

/** A smooth SVG path through the points (Catmull-Rom, as cubic Béziers). */
export function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${f(c1.x)},${f(c1.y)} ${f(c2.x)},${f(c2.y)} ${f(p2.x)},${f(p2.y)}`;
  }
  return d;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A box around points, with a margin on each side, at least `min` wide and high. */
export function boxAround(pts: Pt[], pad = 0.2, min = 40): Box {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const w = Math.max(min, (x1 - x0) * (1 + 2 * pad));
  const h = Math.max(min, (y1 - y0) * (1 + 2 * pad));
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/** A box widened to the shape of the window that shows it, keeping its centre. */
export function fitBox(b: Box, width: number, height: number): Box {
  const aspect = width / height;
  if (b.w / b.h < aspect) {
    const w = b.h * aspect;
    return { x: b.x - (w - b.w) / 2, y: b.y, w, h: b.h };
  }
  const h = b.w / aspect;
  return { x: b.x, y: b.y - (h - b.h) / 2, w: b.w, h };
}
