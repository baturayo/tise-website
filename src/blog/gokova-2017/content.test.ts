import { describe, expect, it } from 'vitest';
import { crew, dayPhases, days, jobs, milePlaces, mileRows, places, questions } from './content';
import { along, milesBetween, onLand } from './gokova';
import { P, dayBox, drawnAt, gulfBox, legs, rings, unitsPerMile } from './gulf';

describe('the plan', () => {
  it('is a week from Bodrum and back, one bay to the next', () => {
    expect(days[0].from).toBe('milta');
    expect(days[days.length - 1].to).toBe('milta');
    for (let i = 1; i < days.length; i++) expect(days[i].from, `day ${days[i].n}`).toBe(days[i - 1].to);
  });

  it('runs Saturday 12 to Friday 18 August 2017, a day at a time', () => {
    days.forEach((d, i) => {
      expect(d.n).toBe(i + 1);
      const date = new Date(`${d.date}T12:00:00Z`);
      expect(d.date).toBe(`2017-08-${12 + i}`);
      expect(date.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })).toBe(d.weekday);
    });
  });

  it('adds up to the briefing’s 150 miles', () => {
    expect(days.reduce((s, d) => s + d.miles, 0)).toBe(150);
  });
});

describe('the chart', () => {
  const km = (a: { x: number; y: number }, b: { x: number; y: number }) => (Math.hypot(a.x - b.x, a.y - b.y) / unitsPerMile) * 1.852;

  it('draws every bay in the water, close to where it is', () => {
    for (const p of Object.values(places)) {
      const at = drawnAt[p.id];
      expect(onLand(at, rings), p.name).toBe(false);
      expect(km(at, P(p.lat, p.lon)), p.name).toBeLessThan(2);
    }
  });

  it('keeps every day’s line on the water between its bays', () => {
    for (const { day, pts } of legs) {
      const inner = along(pts, 0.5).filter((p) => km(p, pts[0]) > 0.6 && km(p, pts[pts.length - 1]) > 0.6);
      const ashore = inner.filter((p) => onLand(p, rings));
      expect(ashore, `day ${day.n}`).toEqual([]);
    }
  });

  it('frames each day around its bays, closer in than the whole gulf', () => {
    for (const day of days) {
      const b = dayBox(day);
      for (const id of [day.from, day.to, ...(day.others ?? [])]) {
        const p = drawnAt[id];
        expect(p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h, `day ${day.n}: ${id}`).toBe(true);
      }
      expect(b.w, `day ${day.n}`).toBeLessThan(gulfBox.w * 1.2);
    }
  });

  it('measures a mile as a minute of latitude', () => {
    expect(unitsPerMile).toBeGreaterThan(5);
    expect(unitsPerMile).toBeLessThan(10);
  });
});

describe('the table of miles', () => {
  it('is a triangle: each place has a distance to every place before it', () => {
    expect(mileRows).toHaveLength(milePlaces.length);
    mileRows.forEach((row, i) => expect(row).toHaveLength(i));
  });

  it('agrees with the plan’s 35 miles from Bodrum to Çatı, give or take the way out of the marina', () => {
    expect(milesBetween(mileRows, milePlaces.indexOf('Bodrum'), milePlaces.indexOf('Çatı'))).toBe(33);
  });
});

describe('who does what', () => {
  it('gives every job to the crew, and every crew member a job', () => {
    for (const j of jobs) {
      expect(j.crew.length, j.name).toBeGreaterThan(0);
      for (const name of j.crew) expect(crew, j.name).toContain(name);
    }
    for (const name of crew) expect(jobs.some((j) => j.crew.includes(name)), name).toBe(true);
  });

  it('uses first names only', () => {
    for (const name of crew) expect(name).toMatch(/^\p{Lu}\p{Ll}+$/u);
  });
});

describe('the Gökova day', () => {
  it('runs from morning to night, in order', () => {
    const at = dayPhases.map((p) => p.from);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(at[0]).toBe(6 * 60);
  });
});

describe('the words', () => {
  it('has an answer among the options of every question', () => {
    for (const q of questions) expect(q.options[q.answer], q.q).toBeDefined();
  });
});
