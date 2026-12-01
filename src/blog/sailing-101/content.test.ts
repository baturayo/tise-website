import { describe, expect, it } from 'vitest';
import { questions, scenarios } from './content';
import { offTheWind, sideOf } from './sailing';

const byTitle = (t: string) => scenarios.find((s) => s.title === t)!;

describe('who gives way: the drawings agree with the answers', () => {
  it('puts the yacht on port tack to give way on opposite tacks', () => {
    const s = byTitle('Opposite tacks');
    const [a, b] = s.vessels;
    expect([sideOf(a.heading), sideOf(b.heading)].sort()).toEqual(['port', 'starboard']);
    expect(s.vessels.find((v) => sideOf(v.heading) === 'port')!.label).toBe(s.answer);
  });

  it('puts the windward yacht (nearer the wind, at the top) to give way on the same tack', () => {
    const s = byTitle('Same tack');
    const [a, b] = s.vessels;
    expect(sideOf(a.heading)).toBe(sideOf(b.heading));
    const windward = a.y < b.y ? a : b;
    expect(windward.label).toBe(s.answer);
  });

  it('has the overtaking yacht come up from astern of the other, on the same course', () => {
    const s = byTitle('Overtaking');
    const [a, b] = s.vessels;
    expect(a.heading).toBe(b.heading);
    const behind = (from: typeof a, to: typeof a) => {
      const along = (to.x - from.x) * Math.sin((from.heading * Math.PI) / 180) - (to.y - from.y) * Math.cos((from.heading * Math.PI) / 180);
      return along > 0;
    };
    const overtaking = behind(a, b) ? a : b;
    expect(overtaking.label).toBe(s.answer);
  });

  it('draws every yacht under sail outside the no-go zone', () => {
    for (const s of scenarios) for (const v of s.vessels) if (v.kind === 'sail') expect(offTheWind(v.heading), s.title).toBeGreaterThanOrEqual(40);
  });

  it('puts the other vessel on the give-way vessel’s starboard side when both are under engine', () => {
    const s = byTitle('Under engine');
    const giver = s.vessels.find((v) => v.label === s.answer)!;
    const other = s.vessels.find((v) => v.label !== s.answer)!;
    // the other's bearing from the give-way vessel, relative to her heading: 0–180° is to starboard
    const bearing = (Math.atan2(other.x - giver.x, -(other.y - giver.y)) * 180) / Math.PI;
    const relative = (((bearing - giver.heading) % 360) + 360) % 360;
    expect(relative).toBeGreaterThan(0);
    expect(relative).toBeLessThan(180);
  });
});

describe('the knowledge check', () => {
  it('has an answer among the options of every question', () => {
    for (const q of questions) expect(q.options[q.answer], q.q).toBeDefined();
  });
});
