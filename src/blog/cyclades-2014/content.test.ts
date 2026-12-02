import { describe, expect, it } from 'vitest';
import { beaufort, checklist, crew, meltemiMonths, questions, sampleRoutes } from './content';
import { days } from './route';

describe('the sample routes', () => {
  const total = (name: string) => sampleRoutes.find((r) => r.name === name)!.days.reduce((s, d) => s + d.miles, 0);

  it('add up to the totals the briefing prints', () => {
    expect(total('Route A')).toBe(156);
    expect(total('Route B')).toBe(218);
  });

  it('put the plan first, with the same days and miles as the chart', () => {
    const plan = sampleRoutes[0];
    expect(plan.partial).toBe(true);
    expect(plan.days.map((d) => d.miles)).toEqual(days.filter((d) => d.planned).map((d) => d.legs[0].planned));
  });

  it('come home the way the chart’s way home does, for Route No1', () => {
    const no1 = sampleRoutes.find((r) => r.name === 'Route No1')!;
    const home = days.find((d) => !d.planned)!;
    expect(no1.days.slice(-2).map((d) => d.miles)).toEqual(home.legs.map((l) => l.planned));
  });
});

describe('the meltemi', () => {
  it('runs from April to October, a month at a time', () => {
    expect(meltemiMonths.map((m) => m.short)).toEqual(['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']);
  });

  it('blows within the Beaufort scale, strongest in July and August', () => {
    for (const m of meltemiMonths)
      for (const b of m.bands) {
        expect(b.from, m.month).toBeGreaterThanOrEqual(0);
        expect(b.to, m.month).toBeLessThanOrEqual(12);
        expect(b.from, m.month).toBeLessThanOrEqual(b.to);
      }
    const top = (name: string) => Math.max(0, ...meltemiMonths.find((m) => m.month === name)!.bands.map((b) => b.to));
    expect(top('July')).toBe(8);
    expect(top('August')).toBe(8);
    expect(top('June')).toBeLessThan(top('July'));
  });
});

describe('the Beaufort scale', () => {
  it('has every force from 0 to 12, in order', () => {
    expect(beaufort.map((b) => b.force)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe('the checklist', () => {
  it('has no item twice in a group, so each tick is its own', () => {
    for (const g of checklist) expect(new Set(g.items).size, g.group).toBe(g.items.length);
  });
});

describe('the quiz', () => {
  it('has an answer among the options of every question', () => {
    for (const q of questions) expect(q.options[q.answer], q.q).toBeDefined();
  });
});

describe('the crew', () => {
  it('is named by first name only', () => {
    expect(crew).toEqual(['Melih', 'Aydın', 'Serdar', 'Ahmet']);
    for (const c of crew) expect(c).not.toMatch(/\s/);
  });
});
