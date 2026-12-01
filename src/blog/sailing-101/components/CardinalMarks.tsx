import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../../hooks/motion';
import { cardinalLight, type Cardinal } from '../sailing';

const D = 92; // from the danger to each mark
const BEARING: Record<Cardinal, number> = { N: 0, E: 90, S: 180, W: 270 };

/** Each mark's colours, top to bottom, and its two cones: the cones point to where the black is. */
const MARKS: Record<Cardinal, { name: string; side: string; bands: ('black' | 'yellow')[]; cones: ['up' | 'down', 'up' | 'down']; topmark: string; colours: string }> = {
  N: { name: 'North cardinal', side: 'north', bands: ['black', 'yellow'], cones: ['up', 'up'], topmark: 'two cones, both pointing up', colours: 'black above yellow' },
  E: { name: 'East cardinal', side: 'east', bands: ['black', 'yellow', 'black'], cones: ['up', 'down'], topmark: 'two cones base to base', colours: 'black, yellow, black' },
  S: { name: 'South cardinal', side: 'south', bands: ['yellow', 'black'], cones: ['down', 'down'], topmark: 'two cones, both pointing down', colours: 'yellow above black' },
  W: { name: 'West cardinal', side: 'west', bands: ['yellow', 'black', 'yellow'], cones: ['down', 'up'], topmark: 'two cones point to point', colours: 'yellow, black, yellow' },
};

const rad = (d: number) => (d * Math.PI) / 180;
const on = (b: number, r: number) => ({ x: r * Math.sin(rad(b)), y: -r * Math.cos(rad(b)) });

/** The mark standing on (0, 0), about 62 units tall. */
function Mark({ mark, lit }: { mark: Cardinal; lit: boolean }) {
  const m = MARKS[mark];
  const h = 30 / m.bands.length;
  const cone = (dir: 'up' | 'down', top: number) =>
    dir === 'up' ? `M-6,${top + 8} L0,${top} L6,${top + 8} Z` : `M-6,${top} L0,${top + 8} L6,${top} Z`;
  return (
    <>
      {m.bands.map((c, i) => (
        <rect key={i} className={`card-mark__band card-mark__band--${c}`} x={-7} y={-30 + i * h} width={14} height={h} />
      ))}
      <line className="card-mark__staff" x1={0} y1={-30} x2={0} y2={-52} />
      <path className="card-mark__cone" d={cone(m.cones[0], -58)} />
      <path className="card-mark__cone" d={cone(m.cones[1], -48)} />
      <circle className={`card-mark__lamp${lit ? ' is-lit' : ''}`} cx={0} cy={-33} r={lit ? 5 : 2.5} />
    </>
  );
}

/** A rhythm strip: the flashes over one period (or ten seconds of a north mark’s continuous quick flashing). */
function Rhythm({ mark, still }: { mark: Cardinal; still: boolean }) {
  const light = cardinalLight(mark);
  const span = Math.max(light.period, 10_000);
  const flashes = Array.from({ length: span / light.period }, (_, k) => light.flashes.map((f) => ({ ...f, at: f.at + k * light.period }))).flat();
  const W = 300;
  const x = (ms: number) => (ms / span) * W;
  return (
    <svg className="rhythm" viewBox={`0 0 ${W} 30`} aria-hidden="true">
      <rect className="rhythm__night" width={W} height={16} />
      {flashes.map((f, i) => (
        <rect key={i} className="rhythm__flash" x={x(f.at)} y={3} width={Math.max(2, x(f.length))} height={10} />
      ))}
      {!still && <line key={mark} className="rhythm__now" x1={0} y1={0} x2={0} y2={16} style={{ animationDuration: `${span}ms` }} />}
      <text className="rhythm__t" x={0} y={28}>
        0 s
      </text>
      <text className="rhythm__t" x={W} y={28} textAnchor="end">
        {span / 1000} s
      </text>
    </svg>
  );
}

/**
 * Four cardinal marks round a danger. Each is named for the side to pass it on, and its light
 * flashes like a clock face: three at east, six and a long one at south, nine at west.
 */
export function CardinalMarks() {
  const still = useReducedMotion();
  const [mark, setMark] = useState<Cardinal>('N');
  const [lit, setLit] = useState(false);
  const m = MARKS[mark];
  const light = cardinalLight(mark);

  useEffect(() => {
    if (still) {
      setLit(false);
      return;
    }
    const light = cardinalLight(mark);
    const t0 = performance.now();
    const span = Math.max(light.period, 10_000);
    const tick = () => {
      const t = (performance.now() - t0) % span % light.period;
      setLit(light.flashes.some((f) => t >= f.at && t < f.at + f.length));
    };
    tick();
    const id = window.setInterval(tick, 40);
    return () => window.clearInterval(id);
  }, [mark, still]);

  const b = BEARING[mark];
  const a1 = on(b - 45, 62);
  const a2 = on(b + 45, 62);
  const a3 = on(b + 45, 168);
  const a4 = on(b - 45, 168);
  const sector = `M${a1.x},${a1.y} L${a4.x},${a4.y} A168,168 0 0 1 ${a3.x},${a3.y} L${a2.x},${a2.y} A62,62 0 0 0 ${a1.x},${a1.y} Z`;
  const t1 = on(b - 30, 142);
  const t2 = on(b + 30, 142);
  const safeLabel = on(b - 30, 112);

  return (
    <figure className="cardinal">
      <svg className="cardinal__svg" viewBox="-170 -170 340 340" role="img" aria-labelledby="cardinal-title">
        <title id="cardinal-title">
          {`A danger with a cardinal mark on each side. The ${m.name.toLowerCase()} is picked out: the safe water is to the ${m.side} of it.`}
        </title>
        <rect className="cardinal__water" x={-170} y={-170} width={340} height={340} />
        <path className="cardinal__safe" d={sector} />
        <path className="cardinal__track" d={`M${t1.x},${t1.y} A142,142 0 0 1 ${t2.x},${t2.y}`} />
        <text className="cardinal__safe-label" x={safeLabel.x} y={safeLabel.y + 4} textAnchor="middle">
          safe water
        </text>
        <path className="cardinal__rock" d="M-26,-6 C-30,-20 -10,-28 2,-22 C16,-30 30,-14 24,0 C30,14 14,26 0,20 C-12,28 -30,14 -26,-6 Z" />
        <text className="cardinal__danger" x={0} y={5} textAnchor="middle">
          Danger
        </text>
        <g className="cardinal__north" transform="translate(-148 -140)">
          <path d="M0,-14 L5,4 L0,0 L-5,4 Z" />
          <text x={0} y={18} textAnchor="middle">
            N
          </text>
        </g>
        {(Object.keys(MARKS) as Cardinal[]).map((k) => {
          const p = on(BEARING[k], D);
          return (
            <g key={k} className={`card-mark${k === mark ? ' is-active' : ''}`} transform={`translate(${p.x} ${p.y + 38}) scale(1.35)`} onClick={() => setMark(k)}>
              <rect className="card-mark__hit" x={-16} y={-64} width={32} height={70} />
              <Mark mark={k} lit={k === mark && lit} />
            </g>
          );
        })}
      </svg>
      <figcaption className="cardinal__panel">
        <div className="seg" role="group" aria-label="Cardinal mark">
          {(Object.keys(MARKS) as Cardinal[]).map((k) => (
            <button key={k} type="button" aria-pressed={k === mark} onClick={() => setMark(k)}>
              {MARKS[k].side[0].toUpperCase() + MARKS[k].side.slice(1)}
            </button>
          ))}
        </div>
        <p className="cardinal__name" aria-live="polite">
          {m.name}: pass to the {m.side} of it.
        </p>
        <dl className="cardinal__facts">
          <div>
            <dt>Topmark</dt>
            <dd>{m.topmark}</dd>
          </div>
          <div>
            <dt>Colours</dt>
            <dd>{m.colours}</dd>
          </div>
          <div>
            <dt>Light</dt>
            <dd>white, {light.name}</dd>
          </div>
        </dl>
        <Rhythm mark={mark} still={still} />
      </figcaption>
    </figure>
  );
}
