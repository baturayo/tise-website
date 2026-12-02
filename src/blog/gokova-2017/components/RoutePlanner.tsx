import { useMemo, useState } from 'react';
import { formatCoords } from '../../../lib/geo';
import { bayNotes, days, places } from '../content';
import { dayBox, routeBox } from '../gulf';
import { GulfChart } from './GulfChart';

const total = days.reduce((s, d) => s + d.miles, 0);

const dateOf = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/** The week as briefed, a day at a time: the day's bays on the chart, and the briefing's notes on them. */
export function RoutePlanner({ still }: { still: boolean }) {
  // null: the whole week
  const [at, setAt] = useState<number | null>(null);
  const day = at === null ? null : days[at];
  const box = useMemo(() => (day ? dayBox(day) : routeBox), [day]);
  const sofar = at === null ? 0 : days.slice(0, at + 1).reduce((s, d) => s + d.miles, 0);
  const go = (i: number | null) => setAt(i === null ? null : Math.min(days.length - 1, Math.max(0, i)));

  const to = day ? places[day.to] : null;
  const notes = day ? (bayNotes[day.to] ?? []) : [];
  const others = day?.others?.map((id) => places[id].name) ?? [];
  const label = day
    ? `Chart of the Gulf of Gökova, day ${day.n}: ${places[day.from].name} to ${day.toName ?? places[day.to].name}.`
    : 'Chart of the Gulf of Gökova with the week’s plan: from Bodrum along the south side of the gulf to its head, and back along the north side.';

  return (
    <figure className="gk-plan">
      <div className="gk-plan__days" role="group" aria-label="Show the plan for">
        <button type="button" className="gk-plan__day" aria-pressed={at === null} onClick={() => go(null)}>
          Week
        </button>
        {days.map((d, i) => (
          <button key={d.n} type="button" className="gk-plan__day" aria-pressed={at === i} onClick={() => go(i)}>
            <span className="visually-hidden">Day </span>
            {d.n}
          </button>
        ))}
      </div>
      <GulfChart className="gk-plan__chart" box={box} active={at} still={still} label={label} />
      <figcaption className="gk-plan__panel" aria-live="polite">
        {day && to ? (
          <>
            <p className="gk-plan__when">
              Day {day.n} · {day.weekday} {dateOf(day.date)}
            </p>
            <h3 className="gk-plan__title">
              {places[day.from].name.replace(', Bodrum', '')} to {day.toName ?? to.name}
            </h3>
            <p className="gk-plan__facts">
              <span>{day.miles} miles planned</span>
              <span>
                {sofar} of {total} so far
              </span>
            </p>
            <p>{day.plan}</p>
            {others.length > 0 && <p className="gk-plan__others">Also on the chart: {others.join(', ')}.</p>}
            {notes.map((n) => (
              <div key={n.title} className="gk-plan__note">
                <p className="gk-plan__note-title">{n.title}, from the briefing</p>
                <p>{n.text}</p>
              </div>
            ))}
            <p className="gk-plan__pos">
              {to.from === 'briefing' ? `${to.name}: ${formatCoords(to)}, from the briefing’s list.` : `${to.name}: position approximate.`}
            </p>
          </>
        ) : (
          <>
            <p className="gk-plan__when">12–19 August 2017</p>
            <h3 className="gk-plan__title">Seven days, six bays</h3>
            <p className="gk-plan__facts">
              <span>{total} miles planned</span>
              <span>15 to 35 a day</span>
            </p>
            <p>
              Out of Bodrum to Çatı on the south side, then a bay at a time up that coast to the head of the gulf, and back along the north
              side to Bodrum. A different bay every night, and the plan flexible. Pick a day.
            </p>
          </>
        )}
        <div className="gk-plan__nav">
          <button type="button" className="btn-text" disabled={at === null} onClick={() => go(at === 0 ? null : (at ?? 0) - 1)}>
            ← {at === 0 ? 'The week' : 'Day before'}
          </button>
          <button type="button" className="btn-text" disabled={at === days.length - 1} onClick={() => go(at === null ? 0 : at + 1)}>
            {at === null ? 'Day 1' : 'Next day'} →
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
