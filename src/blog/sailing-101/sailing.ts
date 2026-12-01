/**
 * The sailing behind the Sailing 101 post's diagrams. Headings are in degrees relative to the wind:
 * 0 is head to wind, 90 has the wind on the beam coming over the port side, 180 is dead downwind,
 * 270 has it on the beam over the starboard side.
 */

export type Tack = 'port' | 'starboard';

const norm = (deg: number) => ((deg % 360) + 360) % 360;

/** How far the bow is off the wind, 0–180°, whichever side the wind is on. */
export function offTheWind(heading: number): number {
  const h = norm(heading);
  return h > 180 ? 360 - h : h;
}

/** Which side the wind comes over; none head to wind or dead downwind. The tack is named by it. */
export function sideOf(heading: number): Tack | null {
  const h = norm(heading);
  if (h === 0 || h === 180) return null;
  return h < 180 ? 'port' : 'starboard';
}

export type PointKey = 'no-go' | 'close-hauled' | 'close-reach' | 'beam-reach' | 'broad-reach' | 'run';

export interface PointOfSail {
  key: PointKey;
  name: string;
  /** what to do with the sheets */
  trim: string;
}

/** The points of sail, by the least angle off the wind each one starts at. Angles vary with the boat and the conditions. */
export const POINTS: (PointOfSail & { from: number })[] = [
  { from: 0, key: 'no-go', name: 'No-go zone', trim: 'No sail can drive the boat here: the sails flap and she slows to a stop, “in irons”. Bear away until they fill.' },
  { from: 40, key: 'close-hauled', name: 'Close hauled', trim: 'Sheets in, sails close to the centreline. This is as close to the wind as most yachts will sail, about 45°.' },
  { from: 55, key: 'close-reach', name: 'Close reach', trim: 'Ease the sheets a little as you bear away.' },
  { from: 80, key: 'beam-reach', name: 'Beam reach', trim: 'The wind is across the boat: ease the sails out about halfway.' },
  { from: 100, key: 'broad-reach', name: 'Broad reach', trim: 'The wind is behind the beam: ease the sails further out, and watch for an accidental gybe.' },
  { from: 160, key: 'run', name: 'Running', trim: 'The wind is from behind: sails right out. Guard against an accidental gybe; the boom can swing across with force.' },
];

export function pointOfSail(heading: number): PointOfSail {
  const off = offTheWind(heading);
  const p = [...POINTS].reverse().find((q) => off >= q.from)!;
  return { key: p.key, name: p.name, trim: p.trim };
}

/** The boom's angle off the centreline, in degrees: eased out as the boat bears away. On the centreline in the no-go zone. */
export function boomAngle(offWind: number): number {
  if (offWind < POINTS[1].from) return 0;
  return Math.min(80, Math.max(8, 0.5 * offWind - 12));
}

export interface SailState {
  heading: number;
  /** the tack the boat is on; kept while she is head to wind or dead downwind */
  tack: Tack;
}

/** Whether turning from `from` by `delta` degrees passes over `target` (or lands on it). */
function passes(from: number, delta: number, target: number): boolean {
  const off = norm(target - from);
  return delta >= 0 ? off <= delta : off === 0 || off >= 360 + delta;
}

/**
 * Turns the boat to a new heading, the short way round, and says whether she tacked (the bow
 * passed through the wind) or gybed (the stern did).
 */
export function turn(state: SailState, heading: number): { state: SailState; event: 'tack' | 'gybe' | null } {
  const to = norm(heading);
  const side = sideOf(to);
  if (side === null || side === state.tack) return { state: { heading: to, tack: state.tack }, event: null };
  const delta = norm(to - state.heading + 180) - 180;
  const throughBow = passes(state.heading, delta, 0);
  const throughStern = passes(state.heading, delta, 180);
  const event = throughBow && !throughStern ? 'tack' : throughStern && !throughBow ? 'gybe' : offTheWind(state.heading) < 90 ? 'tack' : 'gybe';
  return { state: { heading: to, tack: side }, event };
}

/** Distance ÷ speed = time, in whole minutes. */
export function passageMinutes(miles: number, knots: number): number {
  return Math.round((miles / knots) * 60);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export type Cardinal = 'N' | 'E' | 'S' | 'W';

/**
 * A cardinal mark's white light, as flashes within one period (ms): quick flashes, 60 a minute.
 * East, south and west flash like a clock face: 3, 6 (and one long flash) and 9.
 */
export function cardinalLight(mark: Cardinal): { flashes: { at: number; length: number }[]; period: number; name: string } {
  const quick = (n: number) => Array.from({ length: n }, (_, i) => ({ at: i * 1000, length: 250 }));
  switch (mark) {
    case 'N':
      return { flashes: quick(1), period: 1000, name: 'Q, continuous quick flashes' };
    case 'E':
      return { flashes: quick(3), period: 10_000, name: 'Q(3) every 10 seconds' };
    case 'S':
      return { flashes: [...quick(6), { at: 6000, length: 2000 }], period: 15_000, name: 'Q(6) + LFl every 15 seconds: six quick flashes and a long one' };
    case 'W':
      return { flashes: quick(9), period: 15_000, name: 'Q(9) every 15 seconds' };
  }
}
