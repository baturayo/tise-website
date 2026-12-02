import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { beaufort, meltemiMonths } from '../content';

/** A sea for a force on the Beaufort scale: waves grow, break and streak as the wind rises. Decoration only. */
function Sea({ force }: { force: number }) {
  const W = 320;
  const amp = 0.6 + force * 1.5;
  const len = 26 + force * 4;
  const base = 44;
  let d = `M0,${base}`;
  for (let x = 0; x <= W; x += 4) d += ` L${x},${(base - amp * Math.sin((x / len) * Math.PI * 2)).toFixed(1)}`;
  const crests: number[] = [];
  for (let x = len / 4; x < W; x += len) crests.push(x);
  const caps = force >= 3 ? crests.filter((_, i) => i % Math.max(1, 6 - Math.min(5, force - 2)) === 0) : [];
  return (
    <svg className="cy-sea" viewBox={`0 0 ${W} 72`} aria-hidden="true" focusable="false">
      <rect className="cy-sea__sky" width={W} height={72} />
      <path className="cy-sea__water" d={`${d} L${W},72 L0,72 Z`} />
      {caps.map((x) => (
        <path key={x} className="cy-sea__cap" d={`M${x - 5 - force / 2},${base - amp + 4} q${5 + force / 2},-3 ${10 + force},0`} />
      ))}
      {force >= 7 &&
        crests.map((x, i) => (
          <line key={i} className="cy-sea__streak" x1={x - 10} y1={base + 8 + (i % 3) * 7} x2={x + 14} y2={base + 8 + (i % 3) * 7} />
        ))}
    </svg>
  );
}

/**
 * The meltemi month by month, read on the Beaufort scale the briefing includes: pick a month to see
 * how hard the briefing says it blows, and a force to see what the wind and the sea look like.
 */
export function MeltemiScale() {
  const [month, setMonth] = useState(3);
  const [force, setForce] = useState(6);
  const forces = useRef<(HTMLButtonElement | null)[]>([]);
  const m = meltemiMonths[month];
  const b = beaufort[force];

  const pickMonth = (i: number) => {
    setMonth(i);
    const band = meltemiMonths[i].bands[0];
    if (band) setForce(band.to);
  };
  const onForceKey = (e: KeyboardEvent) => {
    const next: Record<string, number> = {
      ArrowRight: force + 1,
      ArrowUp: force + 1,
      ArrowLeft: force - 1,
      ArrowDown: force - 1,
      Home: 0,
      End: 12,
    };
    if (e.key in next) {
      e.preventDefault();
      const f = Math.min(12, Math.max(0, next[e.key]));
      setForce(f);
      forces.current[f]?.focus();
    }
  };
  const inBand = (f: number) => m.bands.find((x) => f >= x.from && f <= x.to);

  return (
    <figure className="cy-meltemi">
      <div className="cy-seg cy-meltemi__months" role="group" aria-label="Month">
        {meltemiMonths.map((x, i) => (
          <button key={x.month} type="button" className="cy-chip" aria-pressed={i === month} onClick={() => pickMonth(i)}>
            <span aria-hidden="true">{x.short}</span>
            <span className="visually-hidden">{x.month}</span>
          </button>
        ))}
      </div>
      <p className="cy-meltemi__text" aria-live="polite">
        <strong>
          {m.month}
          {m.month === 'April' ? ', the month of this trip' : ''}.
        </strong>{' '}
        {m.text}
      </p>

      <div className="cy-scale">
        <div className="cy-scale__bands" aria-hidden="true">
          {m.bands.map((x) => (
            <span
              key={x.when}
              className={`cy-scale__band cy-scale__band--${x.when === 'on occasion' ? 'rare' : 'usual'}`}
              style={{ gridColumn: `${x.from + 1} / ${x.to + 2}` }}
            >
              {x.when}
            </span>
          ))}
        </div>
        <div className="cy-scale__forces" role="radiogroup" aria-label="Beaufort force" onKeyDown={onForceKey}>
          {beaufort.map((x) => (
            <button
              key={x.force}
              ref={(el) => {
                forces.current[x.force] = el;
              }}
              type="button"
              role="radio"
              className={`cy-scale__force${inBand(x.force) ? ' is-meltemi' : ''}`}
              style={{ '--f': x.force } as CSSProperties}
              aria-checked={x.force === force}
              tabIndex={x.force === force ? 0 : -1}
              aria-label={`Force ${x.force}, ${x.name}${inBand(x.force) ? `: the meltemi in ${m.month}, ${inBand(x.force)!.when}` : ''}`}
              onClick={() => setForce(x.force)}
            >
              {x.force}
            </button>
          ))}
        </div>
        <p className="cy-scale__ends" aria-hidden="true">
          <span>Calm</span>
          <span>Hurricane</span>
        </p>
      </div>

      <figcaption className="cy-force" aria-live="polite">
        <p className="cy-force__name">
          <span className="cy-force__n">Force {b.force}</span> {b.name}
        </p>
        <p className="cy-force__wind">
          {b.knots} knots, {b.kmh} km/h
        </p>
        <Sea force={b.force} />
        <p className="cy-force__sea">
          <span className="cy-force__label">Sea</span> {b.sea}
        </p>
      </figcaption>
    </figure>
  );
}
