/**
 * The route in Serdar Bilgiç's briefing for a week in the Cyclades, April 2014: the four days he
 * planned, and the way home from the sample route the briefing reproduces. The planned distances
 * are the briefing's; the turning points follow its route maps and are approximate. Harbours sit
 * on the chart's coastline, which at 1:10m is coarse: a few hundred metres off, at most.
 */
import { nauticalMiles, type LatLon } from '../lib/passage';
import { offTheWind, pointOfSail } from '../sailing-101/sailing';

export interface Place extends LatLon {
  id: PlaceId;
  name: string;
  island: string;
  /** which side of its mark the name is written */
  side: 'left' | 'right';
}

export type PlaceId = 'alimos' | 'korissia' | 'finikas' | 'mykonos' | 'paroikia' | 'merichas';

export const places: Record<PlaceId, Place> = {
  alimos: { id: 'alimos', name: 'Alimos', island: 'Athens', lat: 37.9115, lon: 23.7065, side: 'left' },
  korissia: { id: 'korissia', name: 'Korissia', island: 'Kea', lat: 37.6655, lon: 24.3125, side: 'left' },
  finikas: { id: 'finikas', name: 'Finikas', island: 'Syros', lat: 37.3966, lon: 24.878, side: 'left' },
  // the new marina at Tourlos, north of the town, where the briefing's map puts the day's end
  mykonos: { id: 'mykonos', name: 'Mykonos', island: 'Mykonos', lat: 37.4625, lon: 25.3262, side: 'right' },
  paroikia: { id: 'paroikia', name: 'Paroikia', island: 'Paros', lat: 37.0918, lon: 25.1432, side: 'left' },
  merichas: { id: 'merichas', name: 'Merichas', island: 'Kythnos', lat: 37.4006, lon: 24.3923, side: 'left' },
};

/** A turning point; the ones at the end of a long stretch are named, for the courses table. */
export interface Turn extends LatLon {
  name?: string;
}

export interface Leg {
  from: PlaceId;
  to: PlaceId;
  /** the distance the briefing gives, in nautical miles */
  planned: number;
  /** turning points between, after the briefing's maps */
  via: Turn[];
}

export interface Step {
  id: string;
  /** on the stepper's button */
  label: string;
  /** 1–4 for the planned days */
  day?: number;
  /** ISO date, for the planned days */
  date?: string;
  title: string;
  /** what the briefing shows, in words */
  text: string;
  legs: Leg[];
  /** in Serdar's plan, or (the way home) only in the sample route */
  planned: boolean;
}

const at = (lat: number, lon: number, name?: string): Turn => (name ? { lat, lon, name } : { lat, lon });

export const days: Step[] = [
  {
    id: 'day-1',
    label: 'Day 1',
    day: 1,
    date: '2014-04-26',
    title: 'Alimos to Kea',
    text: 'Out of Alimos marina and down the coast of Attica, round Cape Sounion, then across to Korissia on Kea.',
    planned: true,
    legs: [
      {
        from: 'alimos',
        to: 'korissia',
        planned: 38.7,
        via: [at(37.765, 23.752, 'Off Vouliagmeni'), at(37.637, 24.02, 'Cape Sounion'), at(37.655, 24.27, 'Off Kea')],
      },
    ],
  },
  {
    id: 'day-2',
    label: 'Day 2',
    day: 2,
    date: '2014-04-27',
    title: 'Kea to Syros',
    text: 'Out of the bay at Korissia and round the north of Kea, then south-east across open water to Finikas, on the south-west of Syros.',
    planned: true,
    legs: [
      {
        from: 'korissia',
        to: 'finikas',
        planned: 34.3,
        via: [at(37.7064, 24.3208), at(37.6972, 24.3858, 'North of Kea'), at(37.3882, 24.8706, 'Off Finikas')],
      },
    ],
  },
  {
    id: 'day-3',
    label: 'Day 3',
    day: 3,
    date: '2014-04-28',
    title: 'Syros to Mykonos',
    text: 'Round the south of Syros, then east past the north of Rinia to Mykonos.',
    planned: true,
    legs: [
      {
        from: 'finikas',
        to: 'mykonos',
        planned: 24.9,
        via: [at(37.383, 24.866), at(37.357, 24.872), at(37.442, 25.197, 'North of Rinia')],
      },
    ],
  },
  {
    id: 'day-4',
    label: 'Day 4',
    day: 4,
    date: '2014-04-29',
    title: 'Mykonos to Paros',
    text: 'South through the strait between Mykonos and Delos, across to the north of Paros, and round to Paroikia.',
    planned: true,
    legs: [
      {
        from: 'mykonos',
        to: 'paroikia',
        planned: 28.6,
        via: [at(37.437, 25.3), at(37.17, 25.262, 'North of Paros'), at(37.116, 25.122, 'West of Paros'), at(37.089, 25.1282)],
      },
    ],
  },
  {
    id: 'home',
    label: 'Way home',
    title: 'Back to Athens',
    text: 'The plan stops at Paros. The sample route in the briefing comes home in two long days: to Merichas on Kythnos, then back to Alimos.',
    planned: false,
    legs: [
      {
        from: 'paroikia',
        to: 'merichas',
        planned: 46,
        via: [at(37.089, 25.1282), at(37.1, 25.09), at(37.27, 24.345, 'South of Kythnos'), at(37.3814, 24.3788, 'Off Merichas')],
      },
      {
        from: 'merichas',
        to: 'alimos',
        planned: 45,
        via: [at(37.41, 24.355), at(37.637, 24.02, 'Cape Sounion'), at(37.765, 23.752, 'Off Vouliagmeni')],
      },
    ],
  },
];

/** The whole plan, then each day, then the way home. */
export const overview: Step = {
  id: 'plan',
  label: 'The plan',
  title: 'The plan',
  text: 'Four days out from Athens through the northern Cyclades: Kea, Syros, Mykonos and Paros.',
  planned: true,
  legs: days.filter((d) => d.planned).flatMap((d) => d.legs),
};
export const steps: Step[] = [overview, ...days];

/** A leg's track: the harbour it leaves, its turning points, and the harbour it reaches. */
export function legPath(leg: Leg): Turn[] {
  return [places[leg.from], ...leg.via, places[leg.to]];
}

/** The length of a track along its straight stretches, in nautical miles. */
export function pathMiles(path: LatLon[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += nauticalMiles(path[i - 1], path[i]);
  return total;
}

/** The true course along a rhumb line, 0–360°: what you would steer on a Mercator chart. */
export function course(a: LatLon, b: LatLon): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dPsi = Math.log(Math.tan(Math.PI / 4 + r(b.lat) / 2) / Math.tan(Math.PI / 4 + r(a.lat) / 2));
  const deg = (Math.atan2(r(b.lon - a.lon), dPsi) * 180) / Math.PI;
  return Math.round((deg + 360) % 360);
}

export interface Stretch {
  from: LatLon;
  to: LatLon;
  /** where it ends: a turning point's name, or the harbour's */
  toName?: string;
  course: number;
  miles: number;
}

/** A leg's straight stretches of at least `min` miles: the ones you would set a course for. */
export function stretches(leg: Leg, min = 3): Stretch[] {
  const path = legPath(leg);
  const out: Stretch[] = [];
  for (let i = 1; i < path.length; i++) {
    const miles = nauticalMiles(path[i - 1], path[i]);
    const end = i === path.length - 1 ? places[leg.to].name : path[i].name;
    if (miles >= min) out.push({ from: path[i - 1], to: path[i], toName: end, course: course(path[i - 1], path[i]), miles });
  }
  return out;
}

/** The longest straight stretch of a leg. */
export function longestStretch(leg: Leg): Stretch {
  return stretches(leg, 0).reduce((a, b) => (b.miles > a.miles ? b : a));
}

/** The longest straight stretch of a step. */
export function mainStretch(step: Step): Stretch {
  return step.legs.map(longestStretch).reduce((a, b) => (b.miles > a.miles ? b : a));
}

export type WindKey = 'meltemi' | 'southerly';

/** The two winds the briefing describes, by the directions they blow from (degrees true). */
export const winds: Record<WindKey, { label: string; direction: string; from: [number, number] }> = {
  // north-east in the northern Cyclades, north in the middle ones
  meltemi: { label: 'Meltemi, N to NE', direction: 'north to north-east', from: [0, 45] },
  // spring and autumn
  southerly: { label: 'South to south-west', direction: 'south to south-west', from: [180, 225] },
};

/**
 * The points of sail a course would be on, for a wind anywhere between the two directions given,
 * nearest the wind first; and how far off the wind the course is at either end.
 */
export function pointsOfSail(courseDeg: number, from: [number, number]): { names: string[]; off: [number, number] } {
  const offs: number[] = [];
  for (let w = from[0]; w <= from[1]; w += 5) offs.push(offTheWind(courseDeg - w));
  const sorted = [...offs].sort((a, b) => a - b);
  const names: string[] = [];
  for (const o of sorted) {
    const n = pointOfSail(o).name;
    if (!names.includes(n)) names.push(n);
  }
  return { names, off: [offs[0], offs[offs.length - 1]] };
}

/** "close reach", "close reach to beam reach": a range of points of sail in words, for a table. */
export function describeRange(names: string[]): string {
  const lower = names.map((n) => n.toLowerCase());
  return lower.length === 1 ? lower[0] : `${lower[0]} to ${lower[lower.length - 1]}`;
}

const AS_NOUN: Record<string, string> = {
  'No-go zone': 'a beat',
  'Close hauled': 'close hauled',
  'Close reach': 'a close reach',
  'Beam reach': 'a beam reach',
  'Broad reach': 'a broad reach',
  Running: 'a run',
};

/** The same range for a sentence: "would be anything from close hauled to a beam reach". */
export function sailPhrase(names: string[]): string {
  const [a, b] = [AS_NOUN[names[0]], AS_NOUN[names[names.length - 1]]];
  return names.length === 1 ? a : `anything from ${a} to ${b}`;
}

/** Weekday and date, as written on the page: "Saturday 26 April". */
export function dayDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}

/** A distance in miles to one decimal, as the briefing writes them, or whole when it is whole. */
export function miles(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
