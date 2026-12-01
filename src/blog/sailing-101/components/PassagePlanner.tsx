import { useState } from 'react';
import { formatDuration, passageMinutes } from '../sailing';

const X0 = 24; // where the scale starts
const PER = 9.4; // drawing units per minute of latitude
const MAX = 60;

/**
 * Measure a passage: the dividers spread over the latitude scale, where a minute is a nautical mile,
 * and distance ÷ speed = time.
 */
export function PassagePlanner() {
  const [miles, setMiles] = useState(12);
  const [knots, setKnots] = useState(4);
  const minutes = passageMinutes(miles, knots);
  const right = X0 + miles * PER;
  const apex = { x: (X0 + right) / 2, y: 18 };

  return (
    <figure className="plan">
      <svg className="plan__svg" viewBox="0 0 612 124" role="img" aria-labelledby="plan-title">
        <title id="plan-title">
          {`Dividers spread ${miles} minutes on the latitude scale: ${miles} nautical miles.`}
        </title>
        <rect className="plan__scale" x={X0} y={78} width={MAX * PER} height={14} />
        {Array.from({ length: MAX + 1 }, (_, i) => (
          <line key={i} className="plan__tick" x1={X0 + i * PER} y1={78} x2={X0 + i * PER} y2={i % 10 === 0 ? 100 : i % 5 === 0 ? 96 : 92} />
        ))}
        {Array.from({ length: MAX / 10 + 1 }, (_, i) => (
          <text key={i} className="plan__num" x={X0 + i * 10 * PER} y={116} textAnchor="middle">
            {i * 10}′
          </text>
        ))}
        {Array.from({ length: MAX / 2 }, (_, i) => (
          <rect key={i} className="plan__band" x={X0 + i * 2 * PER} y={78} width={PER} height={6} />
        ))}
        <g className="plan__dividers">
          <line x1={apex.x} y1={apex.y} x2={X0} y2={80} />
          <line x1={apex.x} y1={apex.y} x2={right} y2={80} />
          <circle cx={apex.x} cy={apex.y} r={5} />
        </g>
        <text className="plan__span" x={apex.x} y={apex.y - 6} textAnchor="middle">
          {miles} NM
        </text>
      </svg>
      <figcaption className="plan__panel">
        <label className="range">
          <span className="range__label">
            Distance <output>{miles} NM</output>
          </span>
          <input type="range" min={1} max={MAX} step={1} value={miles} onChange={(e) => setMiles(Number(e.target.value))} />
        </label>
        <label className="range">
          <span className="range__label">
            Speed <output>{knots} kn</output>
          </span>
          <input type="range" min={1} max={10} step={0.5} value={knots} onChange={(e) => setKnots(Number(e.target.value))} />
        </label>
        <p className="plan__sum" aria-live="polite">
          {miles} NM ÷ {knots} kn = <strong>{formatDuration(minutes)}</strong>
        </p>
        <p className="plan__note">Before any allowance for tides, current, wind and delays.</p>
      </figcaption>
    </figure>
  );
}
