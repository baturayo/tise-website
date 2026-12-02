import { describe, expect, it } from 'vitest';
import { afternoonWind, along, beaufort, boxAround, clock, dms, fitBox, forceRange, inTheWater, kmh, milesBetween, nearestCoast, onLand, parseRings, phaseAt, reefFor, smoothPath, sternTo } from './gokova';

describe('dms', () => {
  it('turns degrees, minutes and seconds into decimal degrees', () => {
    expect(dms(36, 30)).toBe(36.5);
    expect(dms(28, 0, 36)).toBeCloseTo(28.01, 10);
    expect(dms(36, 47, 34.09)).toBeCloseTo(36.79280, 5);
  });
});

describe('beaufort', () => {
  it('gives the force of a wind speed in knots', () => {
    expect(beaufort(0).force).toBe(0);
    expect(beaufort(3).force).toBe(1);
    expect(beaufort(10).force).toBe(3);
    expect(beaufort(10.6).force).toBe(3);
    expect(beaufort(11).force).toBe(4);
    expect(beaufort(16).force).toBe(4);
    expect(beaufort(17).force).toBe(5);
    expect(beaufort(21).force).toBe(5);
    expect(beaufort(22).force).toBe(6);
    expect(beaufort(30).force).toBe(7);
    expect(beaufort(70).force).toBe(12);
  });

  it('names it', () => {
    expect(beaufort(14).name).toBe('Moderate breeze');
    expect(beaufort(20).name).toBe('Fresh breeze');
  });

  it('agrees with the ranges it gives for each force', () => {
    for (let f = 0; f <= 11; f++) {
      const [lo, hi] = forceRange(f);
      expect(beaufort(lo).force, `F${f} from ${lo}`).toBe(f);
      expect(beaufort(hi).force, `F${f} to ${hi}`).toBe(f);
    }
    expect(forceRange(4)).toEqual([11, 16]);
    expect(forceRange(5)).toEqual([17, 21]);
  });
});

describe('kmh', () => {
  it('converts knots: a knot is 1.852 km/h', () => {
    expect(kmh(1)).toBe(1.852);
    expect(kmh(10)).toBeCloseTo(18.52, 10);
  });
});

describe('reefFor', () => {
  it('reefs once over 15 knots, and again over 20', () => {
    expect(reefFor(0)).toBe(0);
    expect(reefFor(15)).toBe(0);
    expect(reefFor(15.5)).toBe(1);
    expect(reefFor(20)).toBe(1);
    expect(reefFor(21)).toBe(2);
    expect(reefFor(35)).toBe(2);
  });
});

describe('the Gökova day', () => {
  it('reads minutes after midnight as a clock', () => {
    expect(clock(6 * 60)).toBe('06:00');
    expect(clock(20 * 60 + 30)).toBe('20:30');
    expect(clock(14 * 60 + 5)).toBe('14:05');
  });

  it('finds the part of the day a moment falls in', () => {
    const phases = [{ from: 360, name: 'morning' }, { from: 720, name: 'noon' }, { from: 1080, name: 'evening' }];
    expect(phaseAt(phases, 360).name).toBe('morning');
    expect(phaseAt(phases, 719).name).toBe('morning');
    expect(phaseAt(phases, 720).name).toBe('noon');
    expect(phaseAt(phases, 1200).name).toBe('evening');
    expect(phaseAt(phases, 100).name).toBe('morning');
  });

  it('sketches the afternoon wind: none before noon, up in the afternoon, gone by sunset', () => {
    expect(afternoonWind(9 * 60)).toBe(0);
    expect(afternoonWind(12 * 60)).toBe(0);
    expect(afternoonWind(13 * 60)).toBeGreaterThan(0);
    expect(afternoonWind(13 * 60)).toBeLessThan(1);
    expect(afternoonWind(16 * 60)).toBe(1);
    expect(afternoonWind(19 * 60)).toBeLessThan(1);
    expect(afternoonWind(20 * 60 + 30)).toBe(0);
    expect(afternoonWind(21 * 60)).toBe(0);
  });
});

describe('sternTo', () => {
  const plan = sternTo({ shore: 20, length: 14, depth: 8, chain: 60, line: 50 });

  it('puts the anchor four boat lengths beyond the stern', () => {
    expect(plan.anchorAt).toBe(20 + 4 * 14);
  });

  it('starts going astern two or three boat lengths beyond the anchor', () => {
    expect(plan.startAstern).toEqual([76 + 28, 76 + 42]);
  });

  it('asks for five times the depth in chain, six or seven better', () => {
    expect(plan.chainMin).toBe(40);
    expect(plan.chainBetter).toEqual([48, 56]);
    expect(plan.chainEnough).toBe(true);
    expect(plan.deepest).toBe(12);
  });

  it('says when the chain aboard is too short for the depth', () => {
    expect(sternTo({ shore: 20, length: 12, depth: 14, chain: 60, line: 50 }).chainEnough).toBe(false);
  });

  it('checks the stern line reaches the shore', () => {
    expect(plan.lineReaches).toBe(true);
    expect(sternTo({ shore: 55, length: 12, depth: 8, chain: 60, line: 50 }).lineReaches).toBe(false);
  });
});

describe('milesBetween', () => {
  const rows = [[], [10], [20, 12]];

  it('reads the triangle either way round', () => {
    expect(milesBetween(rows, 1, 0)).toBe(10);
    expect(milesBetween(rows, 0, 1)).toBe(10);
    expect(milesBetween(rows, 2, 1)).toBe(12);
    expect(milesBetween(rows, 1, 2)).toBe(12);
  });

  it('is nothing from a place to itself', () => {
    expect(milesBetween(rows, 2, 2)).toBe(0);
  });

  it('refuses a place that isn’t in the table', () => {
    expect(() => milesBetween(rows, 0, 5)).toThrow();
  });
});

describe('the chart geometry', () => {
  // a square of land, and an island off it drawn twice, as the land and the minor islands can overlap
  const rings = parseRings('M0,0L100,0L100,100L0,100ZM120,20L140,20L140,40L120,40ZM120,20L140,20L140,40L120,40Z');

  it('reads the rings of a path', () => {
    expect(rings).toHaveLength(3);
    expect(rings[0][2]).toEqual({ x: 100, y: 100 });
  });

  it('knows land from water, an island drawn twice included', () => {
    expect(onLand({ x: 10, y: 10 }, rings)).toBe(true);
    expect(onLand({ x: 130, y: 30 }, rings)).toBe(true);
    expect(onLand({ x: 110, y: 30 }, rings)).toBe(false);
    expect(onLand({ x: 150, y: 80 }, rings)).toBe(false);
  });

  it('finds the nearest bit of coast', () => {
    expect(nearestCoast({ x: 95, y: 50 }, rings)).toEqual({ x: 100, y: 50 });
  });

  it('leaves a point in the water where it is, and moves one on land just off the coast', () => {
    expect(inTheWater({ x: 150, y: 50 }, rings)).toEqual({ x: 150, y: 50 });
    const moved = inTheWater({ x: 95, y: 50 }, rings, 2);
    expect(onLand(moved, rings)).toBe(false);
    expect(moved.x).toBeCloseTo(102, 5);
    expect(moved.y).toBeCloseTo(50, 5);
  });

  it('samples along a line, ends included', () => {
    const pts = along([{ x: 0, y: 0 }, { x: 10, y: 0 }], 2.5);
    expect(pts).toHaveLength(5);
    expect(pts[4]).toEqual({ x: 10, y: 0 });
  });

  it('draws a smooth line through every point', () => {
    const d = smoothPath([{ x: 0, y: 0 }, { x: 10, y: 5 }, { x: 20, y: 0 }]);
    expect(d.startsWith('M0.0,0.0C')).toBe(true);
    expect(d).toContain(' 10.0,5.0C');
    expect(d.endsWith(' 20.0,0.0')).toBe(true);
  });

  it('frames points with a margin, and widens a frame to its window', () => {
    const box = boxAround([{ x: 0, y: 0 }, { x: 100, y: 50 }], 0.1, 10);
    expect(box).toEqual({ x: -10, y: -5, w: 120, h: 60 });
    const wide = fitBox({ x: 0, y: 0, w: 100, h: 100 }, 400, 200);
    expect(wide).toEqual({ x: -50, y: 0, w: 200, h: 100 });
    const tall = fitBox({ x: 0, y: 0, w: 100, h: 100 }, 200, 400);
    expect(tall).toEqual({ x: 0, y: -50, w: 100, h: 200 });
  });
});
