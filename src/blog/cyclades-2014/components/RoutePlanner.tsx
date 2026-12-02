import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '../../../hooks/motion';
import { formatDuration, passageMinutes } from '../../sailing-101/sailing';
import { boxAround, type Box } from '../chartView';
import {
  dayDate,
  days,
  describeRange,
  legPath,
  longestStretch,
  mainStretch,
  miles,
  pathMiles,
  places,
  pointsOfSail,
  sailPhrase,
  steps,
  stretches,
  winds,
  type Step,
  type Stretch,
  type WindKey,
} from '../route';
import { AegeanChart, projectLatLon } from './AegeanChart';

const frameOf = (s: Step): Box =>
  boxAround(
    s.legs.flatMap((l) => legPath(l).map((p) => projectLatLon(p.lat, p.lon))),
    0.04,
    80,
  );

const FRAMES = new Map(steps.map((s) => [s.id, frameOf(s)]));
const planned = (s: Step) => s.legs.reduce((sum, l) => sum + l.planned, 0);
const drawn = (s: Step) => s.legs.reduce((sum, l) => sum + pathMiles(legPath(l)), 0);
const three = (n: number) => String(n).padStart(3, '0');

/** How a stretch would sail in a wind anywhere in its range of directions. */
function inWind(st: Stretch, wind: WindKey) {
  const r = pointsOfSail(st.course, winds[wind].from);
  return { range: describeRange(r.names), phrase: sailPhrase(r.names), upwind: r.names.includes('No-go zone') };
}

/** Courses, and how each would sail in the wind picked: each day's longest stretch, or each stretch of a day. */
function Courses({
  rows,
  wind,
  first,
  caption,
}: {
  rows: { key: string; label: string; st: Stretch }[];
  wind: WindKey;
  first: string;
  caption: string;
}) {
  return (
    <table className="cy-legs">
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{first}</th>
          <th scope="col">Course</th>
          <th scope="col">Miles</th>
          <th scope="col">{winds[wind].label}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, label, st }) => {
          const x = inWind(st, wind);
          return (
            <tr key={key} className={x.upwind ? 'is-upwind' : undefined}>
              <th scope="row">{label}</th>
              <td>{three(st.course)}°</td>
              <td>{Math.round(st.miles)}</td>
              <td>{x.range}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const LEG_ROWS = days.flatMap((d) =>
  d.legs.map((l, i) => ({ key: `${d.id}-${i}`, label: d.day ? `Day ${d.day}` : `Home ${i + 1}`, st: longestStretch(l) })),
);

/**
 * The plan, day by day, on a chart: step through the days, see each day's distance and how long it
 * might take, and how its longest stretch would sail in the two winds the briefing describes.
 */
export function RoutePlanner() {
  const still = useReducedMotion();
  const [at, setAt] = useState(0);
  const [wind, setWind] = useState<WindKey>('meltemi');
  const [knots, setKnots] = useState(6);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const step = steps[at];
  const frame = FRAMES.get(step.id)!;
  const active = useMemo(() => (step.id === 'plan' ? [] : [step.id]), [step.id]);

  const go = (i: number, focus = false) => {
    const n = (i + steps.length) % steps.length;
    setAt(n);
    if (focus) buttons.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: at + 1,
      ArrowDown: at + 1,
      ArrowLeft: at - 1,
      ArrowUp: at - 1,
      Home: 0,
      End: steps.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      go(keys[e.key], true);
    }
  };

  const total = planned(step);
  const time = formatDuration(passageMinutes(total, knots));
  const main = mainStretch(step);
  const w = inWind(main, wind);
  const windFrom = winds[wind].direction;
  const from = places[step.legs[0].from];
  const to = places[step.legs[step.legs.length - 1].to];
  const chartLabel =
    step.id === 'plan'
      ? `Chart of the plan: from Alimos in Athens round Cape Sounion to Kea, then Syros, Mykonos and Paros, ${miles(total)} miles in four days, with the sample route’s way home dashed.`
      : `Chart of ${step.day ? `day ${step.day}` : 'the way home'}: ${step.title}, from ${from.name} to ${to.name}, ${miles(total)} miles.${
          wind ? ` Arrows show the wind from ${windFrom}.` : ''
        }`;
  const said =
    step.id === 'plan'
      ? `The plan: ${miles(total)} miles in four days.`
      : `${step.day ? `Day ${step.day}, ${dayDate(step.date!)}` : 'The way home'}: ${step.title}, ${miles(total)} miles.`;

  return (
    <figure className="cy-plan">
      <div className="cy-plan__chart">
        <AegeanChart id="plan-chart" frame={frame} active={active} wind={wind} still={still} label={chartLabel} />
      </div>
      <figcaption className="cy-plan__panel">
        <div className="cy-steps" role="radiogroup" aria-label="Show on the chart" onKeyDown={onKey}>
          {steps.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              className="cy-chip"
              aria-checked={i === at}
              tabIndex={i === at ? 0 : -1}
              onClick={() => go(i)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <p className="visually-hidden" aria-live="polite">
          {said}
        </p>
        <div className="cy-plan__now">
          <p className="cy-plan__when">
            {step.date ? (
              <>
                <span className="cy-plan__n">Day {step.day}</span> {dayDate(step.date)}
              </>
            ) : step.id === 'plan' ? (
              'Saturday 26 to Tuesday 29 April 2014'
            ) : (
              'Not in the plan: from the sample route'
            )}
          </p>
          <h3 className="cy-plan__title">{step.title}</h3>
          <p className="cy-plan__text">{step.text}</p>

          <dl className="cy-facts">
            <div>
              <dt>{step.planned ? 'Planned' : 'Sample route'}</dt>
              <dd>
                {step.legs.length > 1 && step.id !== 'plan'
                  ? `${step.legs.map((l) => miles(l.planned)).join(' + ')} = ${miles(total)} miles`
                  : `${miles(total)} miles`}
              </dd>
            </div>
            <div>
              <dt>On this chart</dt>
              <dd>about {Math.round(drawn(step))} miles</dd>
            </div>
            <div>
              <dt>At {knots} knots</dt>
              <dd>
                about {time}
                {step.id === 'plan' ? ' under way' : ''}
              </dd>
            </div>
          </dl>

          {step.id === 'plan' ? (
            <>
              <p className="cy-plan__wind">Each day’s longest stretch, and how it would sail with the wind from {windFrom}:</p>
              <Courses
                rows={LEG_ROWS}
                wind={wind}
                first="Day"
                caption={`Each day’s longest stretch, and how it would sail with the wind from ${windFrom}`}
              />
            </>
          ) : (
            <>
              <p className="cy-plan__wind">
                <strong>{winds[wind].label}:</strong> the longest stretch, about {Math.round(main.miles)} miles on {three(main.course)}°,
                would be {w.phrase}.
              </p>
              <Courses
                rows={step.legs.flatMap((l, i) => stretches(l).map((st, k) => ({ key: `${i}-${k}`, label: st.toName!, st })))}
                wind={wind}
                first="To"
                caption={`Each stretch of three miles or more, and how it would sail with the wind from ${windFrom}`}
              />
            </>
          )}
        </div>

        <div className="cy-plan__controls">
          <div className="cy-seg" role="group" aria-label="Wind">
            <span className="cy-seg__label">Wind</span>
            {(Object.keys(winds) as WindKey[]).map((k) => (
              <button key={k} type="button" className="cy-chip" aria-pressed={wind === k} onClick={() => setWind(k)}>
                {winds[k].label}
              </button>
            ))}
          </div>
          <label className="cy-range">
            <span className="cy-range__label">
              Average speed <output>{knots} kn</output>
            </span>
            <input type="range" min={4} max={8} step={0.5} value={knots} onChange={(e) => setKnots(Number(e.target.value))} />
          </label>
          <p className="cy-plan__note">
            Courses and the miles on this chart are measured from the briefing’s route maps, roughly; the times assume a steady speed and no
            stops. Which wind came that week, the briefing doesn’t say.
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
