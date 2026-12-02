import { useState } from 'react';
import { beaufort, forceRange, kmh, reefFor } from '../gokova';

const MAX = 30;
const S0 = 18;
const S1 = 400;
const SY = 84;
const sx = (kn: number) => S0 + (kn / MAX) * (S1 - S0);

// the mainsail from the side, mast on the left: head, tack and clew, and its two reefs
const MAST = 58;
const HEAD_Y = 22;
const TACK_Y = 196;
const CLEW_X = 182;
const REEF_Y = [196, 160, 130];
const leechAt = (y: number) => MAST + ((y - HEAD_Y) / (TACK_Y - HEAD_Y)) * (CLEW_X - MAST);

const ADVICE = ['Full mainsail.', 'Time for the first reef: the wind is over 15 knots.', 'Time for the second reef: the wind is over 20 knots.'];
const SAIL = ['Full main', 'First reef', 'Second reef'];

/** How much mainsail for the wind: the briefing's reefing rule against the Beaufort scale. */
export function ReefGauge() {
  const [kn, setKn] = useState(14);
  const reef = reefFor(kn);
  const bf = beaufort(kn);
  const foot = REEF_Y[reef];
  const [gLo, gHi] = [forceRange(4)[0], forceRange(5)[1]];

  return (
    <figure className="gk-reef">
      <div className="gk-reef__figs">
        <svg className="gk-reef__sail-svg" viewBox="0 0 240 236" role="img" aria-labelledby="gk-reef-sail">
          <title id="gk-reef-sail">{`The mainsail: ${SAIL[reef].toLowerCase()}.`}</title>
          <line className="gk-reef__mast" x1={MAST} y1={10} x2={MAST} y2={206} />
          <path className="gk-reef__sail" d={`M${MAST},${HEAD_Y} L${MAST},${foot} L${leechAt(foot).toFixed(1)},${foot} Z`} />
          {REEF_Y.slice(1).map((y, i) => (y < foot ? <line key={i} className="gk-reef__points" x1={MAST + 3} y1={y} x2={leechAt(y) - 3} y2={y} /> : null))}
          {reef > 0 && <rect className="gk-reef__furl" x={MAST + 2} y={TACK_Y - 9} width={CLEW_X - MAST - 6} height={10} rx={5} />}
          <line className="gk-reef__boom" x1={MAST} y1={TACK_Y + 2} x2={CLEW_X + 6} y2={TACK_Y + 2} />
          <text className="gk-reef__label" x={MAST + 6} y={TACK_Y + 26}>
            {SAIL[reef]}
          </text>
        </svg>

        <svg className="gk-reef__scale-svg" viewBox="0 0 420 132" role="img" aria-labelledby="gk-reef-scale">
          <title id="gk-reef-scale">{`${kn} knots on the Beaufort scale: Force ${bf.force}. The briefing's first reef is at 15 knots, the second at 20; the Gökova afternoon, Force 4–5, is ${gLo}–${gHi} knots.`}</title>
          {Array.from({ length: 8 }, (_, f) => {
            const [lo, hi] = forceRange(f);
            const a = sx(f === 0 ? 0 : lo - 0.5);
            const b = sx(Math.min(MAX, hi + 0.5));
            return (
              <g key={f}>
                <rect className={`gk-reef__band${f % 2 ? ' is-odd' : ''}${f === bf.force ? ' is-now' : ''}`} x={a} y={SY - 14} width={b - a} height={14} />
                {f > 0 && (
                  <text className="gk-reef__force" x={(a + b) / 2} y={SY - 19} textAnchor="middle">
                    {`F${f}`}
                  </text>
                )}
              </g>
            );
          })}
          <path className="gk-reef__bracket" d={`M${sx(gLo - 0.5)},${SY - 36}v-6H${sx(gHi + 0.5)}v6`} />
          <text className="gk-reef__gokova" x={(sx(gLo - 0.5) + sx(gHi + 0.5)) / 2} y={SY - 47} textAnchor="middle">
            the Gökova afternoon
          </text>
          {[15, 20].map((k, i) => (
            <g key={k}>
              <path className="gk-reef__rule" d={`M${sx(k)},${SY - 14}V${SY + 2}M${sx(k)},${SY + 20}V${SY + 31}`} />
              <text className="gk-reef__rule-label" x={sx(k) + (i === 0 ? -5 : 5)} y={SY + 42} textAnchor={i === 0 ? 'end' : 'start'}>
                {i === 0 ? '1st reef' : '2nd reef'}
              </text>
            </g>
          ))}
          <line className="gk-reef__axis" x1={S0} y1={SY} x2={S1} y2={SY} />
          {[0, 5, 10, 15, 20, 25, 30].map((k) => (
            <text key={k} className="gk-reef__kn" x={sx(k)} y={SY + 15} textAnchor="middle">
              {k === 30 ? '30 kn' : k}
            </text>
          ))}
          <line className="gk-reef__now" x1={sx(kn)} y1={SY - 16} x2={sx(kn)} y2={SY + 2} />
          <circle className="gk-reef__dot" cx={sx(kn)} cy={SY} r={4.5} />
        </svg>
      </div>
      <figcaption className="gk-reef__panel">
        <label className="range">
          <span className="range__label">
            Wind <output>{kn} knots</output>
          </span>
          <input type="range" min={0} max={MAX} step={1} value={kn} onChange={(e) => setKn(Number(e.target.value))} aria-valuetext={`${kn} knots`} />
        </label>
        <p className="gk-reef__read" aria-live="polite">
          <strong>
            Force {bf.force}, {bf.name.toLowerCase()}
          </strong>{' '}
          · {Math.round(kmh(kn))} km/h. {ADVICE[reef]}
        </p>
      </figcaption>
    </figure>
  );
}
