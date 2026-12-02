import { describe, expect, it } from 'vitest';
import { project, type Pt } from '../../lib/chart';
import { aegeanChart } from './aegeanChart';
import {
  course,
  days,
  describeRange,
  dayDate,
  legPath,
  mainStretch,
  miles,
  overview,
  pathMiles,
  places,
  pointsOfSail,
  sailPhrase,
  stretches,
  winds,
} from './route';

const plan = days.filter((d) => d.planned);
const home = days.find((d) => !d.planned)!;

describe('the plan', () => {
  it('has the four days and distances of the briefing’s intended route', () => {
    expect(plan.map((d) => d.legs[0].planned)).toEqual([38.7, 34.3, 24.9, 28.6]);
    expect(plan.map((d) => d.date)).toEqual(['2014-04-26', '2014-04-27', '2014-04-28', '2014-04-29']);
    expect(plan.map((d) => d.day)).toEqual([1, 2, 3, 4]);
    expect(overview.legs.reduce((s, l) => s + l.planned, 0)).toBeCloseTo(126.5);
  });

  it('starts on Saturday 26 April 2014, from Alimos', () => {
    expect(dayDate('2014-04-26')).toBe('Saturday 26 April');
    expect(plan[0].legs[0].from).toBe('alimos');
  });

  it('joins up: each day leaves from where the one before ended, and the way home ends at Alimos', () => {
    const legs = days.flatMap((d) => d.legs);
    for (let i = 1; i < legs.length; i++) expect(legs[i].from, `leg ${i}`).toBe(legs[i - 1].to);
    expect(legs[legs.length - 1].to).toBe('alimos');
  });

  it('comes home by Merichas, in the sample route’s two long days', () => {
    expect(home.legs.map((l) => [l.from, l.to, l.planned])).toEqual([
      ['paroikia', 'merichas', 46],
      ['merichas', 'alimos', 45],
    ]);
  });

  it('draws each day within a tenth of the distance the briefing gives', () => {
    for (const d of days)
      for (const l of d.legs) {
        const drawn = pathMiles(legPath(l));
        expect(Math.abs(drawn - l.planned) / l.planned, `${d.id}: ${drawn.toFixed(1)} drawn, ${l.planned} planned`).toBeLessThan(0.1);
      }
  });

  it('keeps every leg at sea on the chart', () => {
    const P = (p: { lat: number; lon: number }) => project(aegeanChart, p.lon, p.lat);
    const rings = aegeanChart.land
      .split('Z')
      .filter(Boolean)
      .map((r) =>
        r
          .replace(/^M/, '')
          .split('L')
          .map((xy) => ({ x: Number(xy.split(',')[0]), y: Number(xy.split(',')[1]) })),
      );
    const side = (a: Pt, b: Pt, c: Pt) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    const cross = (a: Pt, b: Pt, c: Pt, d: Pt) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
    for (const d of days)
      for (const l of d.legs) {
        const pts = legPath(l).map(P);
        for (let i = 1; i < pts.length; i++)
          for (const ring of rings)
            for (let k = 0; k < ring.length; k++) {
              const hit = cross(pts[i - 1], pts[i], ring[k === 0 ? ring.length - 1 : k - 1], ring[k]);
              expect(hit, `${d.id}, stretch ${i}, near ${ring[k].x},${ring[k].y}`).toBe(false);
            }
      }
  });

  it('puts every harbour on the chart', () => {
    for (const p of Object.values(places)) {
      const xy = project(aegeanChart, p.lon, p.lat);
      expect(xy.x, p.name).toBeGreaterThan(0);
      expect(xy.x, p.name).toBeLessThan(aegeanChart.width);
      expect(xy.y, p.name).toBeGreaterThan(0);
      expect(xy.y, p.name).toBeLessThan(aegeanChart.height);
    }
  });
});

describe('stretches', () => {
  it('names where every long stretch ends, for the table of courses', () => {
    for (const d of days)
      for (const l of d.legs) for (const st of stretches(l)) expect(st.toName, `${d.id} to ${st.to.lat},${st.to.lon}`).toBeTruthy();
  });

  it('ends the way home beating up the coast to Alimos in a meltemi', () => {
    const last = stretches(home.legs[1]).at(-1)!;
    expect(last.toName).toBe('Alimos');
    expect(pointsOfSail(last.course, winds.meltemi.from).names[0]).toBe('No-go zone');
  });
});

describe('course', () => {
  it('is the true course from one position to another', () => {
    expect(course({ lat: 37, lon: 24 }, { lat: 37.5, lon: 24 })).toBe(0);
    expect(course({ lat: 37, lon: 24 }, { lat: 37, lon: 24.5 })).toBe(90);
    expect(course({ lat: 37.5, lon: 24 }, { lat: 37, lon: 24 })).toBe(180);
    expect(course({ lat: 37, lon: 24.5 }, { lat: 37, lon: 24 })).toBe(270);
  });

  it('takes the plan south-east from Kea to Syros, and the way home north-west to Athens', () => {
    expect(mainStretch(days[1]).course).toBeGreaterThan(110);
    expect(mainStretch(days[1]).course).toBeLessThan(140);
    const lastHome = stretches(home.legs[1]);
    expect(lastHome[0].course).toBeGreaterThan(290);
    expect(lastHome[0].course).toBeLessThan(330);
  });
});

describe('pointsOfSail', () => {
  it('names the points of sail for a wind between two directions, nearest the wind first', () => {
    expect(pointsOfSail(180, [0, 0]).names).toEqual(['Running']);
    expect(pointsOfSail(0, [0, 0]).names).toEqual(['No-go zone']);
    expect(pointsOfSail(90, winds.meltemi.from)).toEqual({ names: ['Close hauled', 'Close reach', 'Beam reach'], off: [90, 45] });
  });

  it('puts the outward days off the wind in a meltemi, and the way home into it', () => {
    const near = (s: { course: number }) => Math.min(...pointsOfSail(s.course, winds.meltemi.from).off);
    expect(near(mainStretch(days[1]))).toBeGreaterThan(80);
    expect(near(stretches(home.legs[1])[0])).toBeLessThan(60);
  });

  it('reads as words', () => {
    expect(describeRange(['Close reach'])).toBe('close reach');
    expect(describeRange(['Close hauled', 'Close reach', 'Beam reach'])).toBe('close hauled to beam reach');
    expect(sailPhrase(['Running'])).toBe('a run');
    expect(sailPhrase(['Close hauled', 'Close reach', 'Beam reach'])).toBe('anything from close hauled to a beam reach');
    expect(sailPhrase(['No-go zone', 'Close hauled'])).toBe('anything from a beat to close hauled');
  });
});

describe('miles', () => {
  it('writes the briefing’s distances as it does', () => {
    expect(miles(38.7)).toBe('38.7');
    expect(miles(46)).toBe('46');
  });
});
