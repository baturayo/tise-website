import { describe, expect, it } from 'vitest';
import { boomAngle, cardinalLight, formatDuration, offTheWind, passageMinutes, pointOfSail, sideOf, turn } from './sailing';

describe('offTheWind', () => {
  it('is the angle between the heading and the wind, either side', () => {
    expect(offTheWind(0)).toBe(0);
    expect(offTheWind(45)).toBe(45);
    expect(offTheWind(315)).toBe(45);
    expect(offTheWind(180)).toBe(180);
    expect(offTheWind(-90)).toBe(90);
    expect(offTheWind(450)).toBe(90);
  });
});

describe('sideOf', () => {
  it('puts the wind over the port side when the bow is to the right of the wind', () => {
    expect(sideOf(45)).toBe('port');
    expect(sideOf(135)).toBe('port');
  });
  it('and over the starboard side when the bow is to the left of it', () => {
    expect(sideOf(315)).toBe('starboard');
    expect(sideOf(200)).toBe('starboard');
  });
  it('has no side head to wind or dead downwind', () => {
    expect(sideOf(0)).toBeNull();
    expect(sideOf(180)).toBeNull();
    expect(sideOf(360)).toBeNull();
  });
});

describe('pointOfSail', () => {
  it('names each point of sail by the angle off the wind', () => {
    const at = (h: number) => pointOfSail(h).key;
    expect(at(0)).toBe('no-go');
    expect(at(30)).toBe('no-go');
    expect(at(45)).toBe('close-hauled');
    expect(at(60)).toBe('close-reach');
    expect(at(90)).toBe('beam-reach');
    expect(at(135)).toBe('broad-reach');
    expect(at(175)).toBe('run');
    expect(at(185)).toBe('run');
    expect(at(270)).toBe('beam-reach');
    expect(at(315)).toBe('close-hauled');
  });
});

describe('boomAngle', () => {
  it('lets the sails out as the boat bears away', () => {
    const angles = [45, 60, 90, 135, 180].map(boomAngle);
    expect([...angles].sort((a, b) => a - b)).toEqual(angles);
    expect(boomAngle(45)).toBeLessThan(15);
    expect(boomAngle(180)).toBeGreaterThan(70);
    expect(boomAngle(180)).toBeLessThanOrEqual(85);
  });
  it('keeps the boom on the centreline in the no-go zone, where the sails just flap', () => {
    expect(boomAngle(10)).toBe(0);
  });
});

describe('turn', () => {
  it('stays on the same tack while the wind stays on the same side', () => {
    expect(turn({ heading: 60, tack: 'port' }, 90)).toEqual({ state: { heading: 90, tack: 'port' }, event: null });
  });
  it('tacks when the bow passes through the wind', () => {
    expect(turn({ heading: 20, tack: 'port' }, 340)).toEqual({ state: { heading: 340, tack: 'starboard' }, event: 'tack' });
    expect(turn({ heading: 340, tack: 'starboard' }, 15)).toEqual({ state: { heading: 15, tack: 'port' }, event: 'tack' });
  });
  it('gybes when the stern passes through the wind', () => {
    expect(turn({ heading: 170, tack: 'port' }, 190)).toEqual({ state: { heading: 190, tack: 'starboard' }, event: 'gybe' });
    expect(turn({ heading: 200, tack: 'starboard' }, 160)).toEqual({ state: { heading: 160, tack: 'port' }, event: 'gybe' });
  });
  it('keeps the old tack head to wind or dead downwind, and changes it on the way out', () => {
    const headToWind = turn({ heading: 10, tack: 'port' }, 0);
    expect(headToWind).toEqual({ state: { heading: 0, tack: 'port' }, event: null });
    expect(turn(headToWind.state, 350)).toEqual({ state: { heading: 350, tack: 'starboard' }, event: 'tack' });
    // falling back onto the same tack is not a tack
    expect(turn(headToWind.state, 10).event).toBeNull();
    const deadDownwind = turn({ heading: 170, tack: 'port' }, 180);
    expect(turn(deadDownwind.state, 190).event).toBe('gybe');
  });
});

describe('passageMinutes and formatDuration', () => {
  it('works out distance ÷ speed = time', () => {
    expect(passageMinutes(12, 4)).toBe(180);
    expect(passageMinutes(10, 4)).toBe(150);
    expect(passageMinutes(5, 6)).toBe(50);
  });
  it('writes the time as a sailor would say it', () => {
    expect(formatDuration(180)).toBe('3 h');
    expect(formatDuration(150)).toBe('2 h 30 min');
    expect(formatDuration(50)).toBe('50 min');
  });
});

describe('cardinalLight', () => {
  const flashes = (m: Parameters<typeof cardinalLight>[0]) => cardinalLight(m).flashes;
  const total = (m: Parameters<typeof cardinalLight>[0]) => cardinalLight(m).period;

  it('flashes quick and continuously on a north mark', () => {
    expect(flashes('N').length).toBeGreaterThan(0);
    expect(flashes('N').every((f) => f.length < 500)).toBe(true);
  });
  it('flashes like a clock face: 3 for east, 6 and a long one for south, 9 for west', () => {
    expect(flashes('E')).toHaveLength(3);
    expect(total('E')).toBe(10_000);
    expect(flashes('S')).toHaveLength(7);
    expect(flashes('S').at(-1)!.length).toBeGreaterThanOrEqual(2_000);
    expect(total('S')).toBe(15_000);
    expect(flashes('W')).toHaveLength(9);
    expect(total('W')).toBe(15_000);
  });
  it('keeps every flash inside its period, one after another', () => {
    for (const m of ['N', 'E', 'S', 'W'] as const) {
      const { flashes: list, period } = cardinalLight(m);
      list.forEach((f, i) => {
        expect(f.at + f.length).toBeLessThanOrEqual(period);
        if (i > 0) expect(f.at).toBeGreaterThan(list[i - 1].at + list[i - 1].length);
      });
    }
  });
});
