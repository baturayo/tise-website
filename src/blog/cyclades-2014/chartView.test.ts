import { describe, expect, it } from 'vitest';
import { between, boxAround, fitView } from './chartView';

describe('boxAround', () => {
  it('frames the points with a margin', () => {
    const b = boxAround(
      [
        { x: 100, y: 100 },
        { x: 300, y: 200 },
      ],
      0.1,
    );
    expect(b).toEqual({ x: 80, y: 90, w: 240, h: 120 });
  });

  it('is never smaller than the minimum, so a short hop is not blown up', () => {
    const b = boxAround([{ x: 50, y: 50 }], 0.1, 60);
    expect(b).toEqual({ x: 20, y: 20, w: 60, h: 60 });
  });
});

describe('fitView', () => {
  const box = { x: 0, y: 0, w: 200, h: 100 };

  it('has the window’s shape, so nothing is stretched', () => {
    for (const [W, H] of [
      [1000, 500],
      [360, 480],
      [1440, 800],
    ]) {
      const v = fitView(box, W, H);
      expect(v.w / v.h).toBeCloseTo(W / H);
    }
  });

  it('shows the whole box, centred', () => {
    const v = fitView(box, 400, 400);
    expect(v.w).toBeCloseTo(200);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(-50);
  });

  it('keeps the box out of the space left clear for a title', () => {
    const W = 1000;
    const H = 500;
    const v = fitView(box, W, H, 400, 0);
    const toScreen = (x: number) => ((x - v.x) / v.w) * W;
    expect(toScreen(box.x)).toBeGreaterThanOrEqual(400 - 1e-9);
    expect(toScreen(box.x + box.w)).toBeLessThanOrEqual(W + 1e-9);
    const below = fitView(box, 400, 600, 0, 100);
    const toScreenY = (y: number) => ((y - below.y) / below.h) * 600;
    expect(toScreenY(box.y + box.h)).toBeLessThanOrEqual(500 + 1e-9);
  });
});

describe('fitView with a margin', () => {
  it('leaves that much room round the box, for the names', () => {
    const box = { x: 0, y: 0, w: 200, h: 100 };
    const W = 600;
    const H = 400;
    const v = fitView(box, W, H, 0, 0, 50);
    const sx = (x: number) => ((x - v.x) / v.w) * W;
    const sy = (y: number) => ((y - v.y) / v.h) * H;
    expect(sx(box.x)).toBeGreaterThanOrEqual(50 - 1e-9);
    expect(sx(box.x + box.w)).toBeLessThanOrEqual(W - 50 + 1e-9);
    expect(sy(box.y)).toBeGreaterThanOrEqual(50 - 1e-9);
    expect(sy(box.y + box.h)).toBeLessThanOrEqual(H - 50 + 1e-9);
  });
});

describe('between', () => {
  it('moves part of the way from one frame to the next', () => {
    expect(between({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 20, w: 30, h: 50 }, 0.5)).toEqual({ x: 5, y: 10, w: 20, h: 30 });
  });
});
