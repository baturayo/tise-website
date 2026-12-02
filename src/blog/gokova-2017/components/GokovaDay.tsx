import { useState } from 'react';
import { dayPhases } from '../content';
import { afternoonWind, clock, forceRange, phaseAt } from '../gokova';

const START = 6 * 60;
const END = 21 * 60;
const SUNRISE = 6 * 60;
const SUNSET = 20 * 60 + 30;
const X0 = 28;
const X1 = 336;
const HORIZON = 112;
const BASE = 214;
const TOP = 142;
const x = (m: number) => X0 + ((m - START) / (END - START)) * (X1 - X0);

/** The sun's height on its arc over the day, 0 at the horizon. */
const sunUp = (m: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (m - SUNRISE) / (SUNSET - SUNRISE))));

const windPath = (() => {
  const pts: string[] = [];
  for (let m = START; m <= END; m += 5) pts.push(`${x(m).toFixed(1)},${(BASE - afternoonWind(m) * (BASE - TOP)).toFixed(1)}`);
  return `M${x(START)},${BASE}L${pts.join('L')}L${x(END)},${BASE}Z`;
})();

const sunArc = (() => {
  const pts: string[] = [];
  for (let m = SUNRISE; m <= SUNSET; m += 10) pts.push(`${x(m).toFixed(1)},${(HORIZON - sunUp(m) * 84).toFixed(1)}`);
  return `M${pts.join('L')}`;
})();

const WIND_NOW: Record<(typeof dayPhases)[number]['wind'], string> = {
  none: 'No afternoon wind yet.',
  starting: 'Starting, from the west.',
  up: 'Force 4–5, from the west, north-west or south-west.',
  dying: 'Dying away.',
};

/** A summer day in the gulf as the briefing tells it: the sun, the afternoon wind, and the day's sailing. Slide through it. */
export function GokovaDay() {
  const [t, setT] = useState(10 * 60);
  const phase = phaseAt(dayPhases, t);
  const w = afternoonWind(t);
  const sunY = HORIZON - sunUp(t) * 84;
  const night = t >= SUNSET;
  const [lo, hi] = [forceRange(4)[0], forceRange(5)[1]];
  const wind = phase.from >= SUNSET ? 'Gone, since the evening.' : WIND_NOW[phase.wind];

  return (
    <figure className="gk-day">
      <svg className="gk-day__svg" viewBox="0 0 420 246" role="img" aria-labelledby="gk-day-title">
        <title id="gk-day-title">{`A summer day in the Gulf of Gökova at ${clock(t)}: ${phase.name.toLowerCase()}. ${wind}`}</title>
        <rect className={`gk-day__sky${night ? ' is-night' : ''}`} x={X0} y={20} width={X1 - X0} height={HORIZON - 20} />
        <rect className="gk-day__night" x={x(SUNSET)} y={20} width={X1 - x(SUNSET)} height={BASE - 20} />
        <path className="gk-day__arc" d={sunArc} />
        {!night && <circle className="gk-day__sun" cx={x(t)} cy={sunY} r={9} />}
        <line className="gk-day__horizon" x1={X0} y1={HORIZON} x2={X1} y2={HORIZON} />
        <text className="gk-day__note" x={x(SUNRISE) + 4} y={HORIZON - 6}>
          sunrise
        </text>
        <text className="gk-day__note" x={x(SUNSET) - 4} y={HORIZON - 6} textAnchor="end">
          sunset
        </text>

        <path className="gk-day__wind" d={windPath} />
        <text className="gk-day__wind-label" x={x(16.5 * 60)} y={TOP - 6} textAnchor="middle">
          {`Force 4–5, ${lo}–${hi} kn`}
        </text>
        <text className="gk-day__note" x={X0 + 2} y={BASE - 6}>
          afternoon wind
        </text>
        <line className="gk-day__base" x1={X0} y1={BASE} x2={X1} y2={BASE} />
        {[6, 9, 12, 15, 18, 21].map((h) => (
          <g key={h}>
            <line className="gk-day__tick" x1={x(h * 60)} y1={BASE} x2={x(h * 60)} y2={BASE + 5} />
            <text className="gk-day__hour" x={x(h * 60)} y={BASE + 20} textAnchor="middle">
              {clock(h * 60)}
            </text>
          </g>
        ))}

        <line className="gk-day__now" x1={x(t)} y1={18} x2={x(t)} y2={BASE} />
        <text className="gk-day__now-label" x={x(t)} y={13} textAnchor={t > 19 * 60 ? 'end' : t < 8 * 60 ? 'start' : 'middle'}>
          {clock(t)}
        </text>

        {/* the wind's direction, when it blows: from the west, between north-west and south-west */}
        <g className="gk-day__compass" transform="translate(381 170)">
          <circle r={23} />
          <path className="gk-day__spread" d="M0,0 L-16.3,-16.3 A23,23 0 0 0 -16.3,16.3 Z" opacity={w > 0 ? 1 : 0.25} />
          <text y={-28} textAnchor="middle">
            N
          </text>
          <text className="gk-day__compass-label" y={40} textAnchor="middle">
            from the west
          </text>
          <g opacity={w > 0 ? 0.4 + 0.6 * w : 0.15}>
            <line x1={-21} y1={0} x2={8} y2={0} />
            <path d="M14,0 L6,-5 L6,5 Z" />
          </g>
        </g>
      </svg>
      <figcaption className="gk-day__panel">
        <label className="range">
          <span className="range__label">
            Time of day <output>{clock(t)}</output>
          </span>
          <input type="range" min={START} max={END} step={15} value={t} onChange={(e) => setT(Number(e.target.value))} aria-valuetext={clock(t)} />
        </label>
        <div className="gk-day__jump" role="group" aria-label="Go to">
          {dayPhases.map((p) => (
            <button key={p.name} type="button" className="chip" aria-pressed={phase.name === p.name} onClick={() => setT(Math.min(END, p.from + (p.from >= SUNSET ? 0 : 60)))}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="gk-day__read" aria-live="polite">
          <p className="gk-day__phase">{phase.name}</p>
          <p>{phase.text}</p>
          <p className="gk-day__wind-now">
            <strong>Wind:</strong> {wind}
          </p>
        </div>
        <p className="gk-day__aside">The wind here is a sketch of the briefing’s words, not a forecast or a measurement.</p>
      </figcaption>
    </figure>
  );
}
