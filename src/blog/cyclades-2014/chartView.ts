/** Framing the Aegean chart: which part of it a window shows. All in chart units (x east, y south). */
import type { Pt } from '../../lib/chart';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A box round points with a margin (a share of its size each side), at least `min` across. */
export function boxAround(pts: Pt[], pad = 0.15, min = 60): Box {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const w = Math.max(min, (x1 - x0) * (1 + 2 * pad));
  const h = Math.max(min, (y1 - y0) * (1 + 2 * pad));
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/**
 * The viewBox that shows a box whole in a window W × H screen pixels, centred in what is left of
 * it after keeping `left` pixels clear on the left and `bottom` at the bottom (for a title over
 * the chart), and a `margin` all round (for the names on the chart). The viewBox has the window's
 * shape, so the chart is never stretched.
 */
export function fitView(box: Box, W: number, H: number, left = 0, bottom = 0, margin = 0): Box {
  const aw = Math.max(1, W - left - 2 * margin);
  const ah = Math.max(1, H - bottom - 2 * margin);
  const s = Math.max(box.w / aw, box.h / ah);
  return {
    x: box.x - (left + margin) * s - (aw * s - box.w) / 2,
    y: box.y - margin * s - (ah * s - box.h) / 2,
    w: W * s,
    h: H * s,
  };
}

/** Part of the way from one frame to another, for moving the chart smoothly. */
export function between(a: Box, b: Box, k: number): Box {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k };
}
