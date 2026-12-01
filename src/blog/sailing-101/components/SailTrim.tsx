import { useId, useState } from 'react';

const L = { x: 104, y: 132 }; // the sail's leading edge, its luff
const C = 184; // its chord
const DEPTH = 14;
const GAP = 17; // between the streamlines

type Pt = { x: number; y: number };
const add = (a: Pt, b: Pt, k = 1): Pt => ({ x: a.x + b.x * k, y: a.y + b.y * k });

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
function smooth(pts: Pt[]): string {
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

type Flow = 'luffing' | 'trimmed' | 'stalled';
const flowAt = (angle: number): Flow => (angle < 7 ? 'luffing' : angle <= 22 ? 'trimmed' : 'stalled');

const SAYS: Record<Flow, { name: string; text: string }> = {
  luffing: {
    name: 'Luffing',
    text: 'The sheet is too far out. The front of the sail flaps and the windward telltale lifts. Pull the sheet in, or bear away.',
  },
  trimmed: {
    name: 'Trimmed',
    text: 'Both telltales stream aft: the air flows smoothly round both sides of the sail, and it pulls hard. Part of that force drives the yacht forward; the rest pushes her sideways, and the keel’s grip on the water resists it.',
  },
  stalled: {
    name: 'Stalled',
    text: 'The sheet is in too tight. The air breaks away from the leeward side, and the leeward telltale droops and twirls. Ease the sheet until it streams again.',
  },
};

/** How hard the sail pulls at an angle to the wind, 0–1: nothing while it flaps, most when trimmed, less once stalled. */
const pull = (a: number) => (a < 5 ? 0 : a <= 18 ? (a - 5) / 13 : Math.max(0.45, 1 - (a - 18) / 30));

/**
 * A sail seen from above, as a wing in the wind (from the left). Trim the sheet and watch the
 * airflow and the two telltales near the luff.
 */
export function SailTrim() {
  const id = useId();
  const [angle, setAngle] = useState(3);
  const flow = flowAt(angle);
  const a = (angle * Math.PI) / 180;
  const u = { x: Math.cos(a), y: -Math.sin(a) }; // along the chord, aft
  const n = { x: u.y, y: -u.x }; // across it, to leeward (up)
  const at = (t: number, off = 0): Pt => {
    const camber = flow === 'luffing' ? DEPTH * 0.3 * 4 * t * (1 - t) - (t < 0.45 ? 5 * Math.sin(t * Math.PI * 4.4) * (1 - t / 0.45) : 0) : DEPTH * 4 * t * (1 - t);
    return add(add(L, u, C * t), n, camber + off);
  };
  const sail = smooth(Array.from({ length: 13 }, (_, i) => at(i / 12)));

  const lines = [1, 2, 3, -1, -2, -3].map((k) => {
    const off = k * GAP;
    const y0 = L.y - off;
    const start = { x: 0, y: y0 };
    const before = { x: L.x - 46, y: y0 };
    const mid = at(0.5, off);
    const end = at(1, off);
    const tail = add(end, u, 70);
    const separated = flow === 'stalled' && (k === 1 || k === 2);
    if (separated) {
      const from = at(0.3, off);
      // the flow leaves the sail and rolls up into eddies behind it
      const eddies = [0, 1, 2].map((i) => add(add(from, u, 40 + i * 42), n, 10 + i * 4));
      const loops = eddies.map((e) => `M${(e.x - 9).toFixed(1)},${e.y.toFixed(1)} a9,9 0 1 1 18,0 a6,6 0 1 1 -12,0`).join(' ');
      return { k, d: smooth([start, before, at(0.12, off), from]), loops };
    }
    return { k, d: smooth([start, before, mid, end, tail]) };
  });

  const tell = (side: 1 | -1, state: 'stream' | 'flutter') => {
    const base = at(0.16, side * 6);
    const dir = state === 'stream' ? u : add(add({ x: 0, y: 0 }, u, 0.3), n, side * 0.95);
    const tip = add(base, dir, 18);
    const bend = add(add(base, dir, 9), n, state === 'stream' ? 1.5 : 4);
    return { d: `M${base.x.toFixed(1)},${base.y.toFixed(1)} Q${bend.x.toFixed(1)},${bend.y.toFixed(1)} ${tip.x.toFixed(1)},${tip.y.toFixed(1)}`, state };
  };
  const leeward = tell(1, flow === 'stalled' ? 'flutter' : 'stream');
  const windward = tell(-1, flow === 'luffing' ? 'flutter' : 'stream');

  const force = pull(angle);
  const ce = at(0.4);
  // the sail's force: mostly across the wind, a little downwind
  const fTip = { x: ce.x + 14 * force, y: ce.y - 78 * force };

  return (
    <figure className={`trim trim--${flow}`}>
      <svg className="trim__svg" viewBox="0 0 400 230" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>
          {`A sail seen from above in a wind from the left, ${SAYS[flow].name.toLowerCase()}, at ${angle}° to the wind.`}
        </title>
        <defs>
          <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" className="trim__arrowhead" />
          </marker>
        </defs>
        {lines.map((l) => (
          <g key={l.k}>
            <path className="trim__flow" d={l.d} />
            {l.loops && <path className="trim__eddy" d={l.loops} />}
          </g>
        ))}
        <path className={`trim__sail${flow === 'luffing' ? ' trim__sail--flap' : ''}`} d={sail} />
        <circle className="trim__luff" cx={L.x} cy={L.y} r={3} />
        <path className={`trim__tell trim__tell--${leeward.state}`} d={leeward.d} />
        <path className={`trim__tell trim__tell--${windward.state}`} d={windward.d} />
        {force > 0.05 && <line className="trim__force" x1={ce.x} y1={ce.y} x2={fTip.x} y2={fTip.y} markerEnd={`url(#${id}-arrow)`} />}
        {force > 0.05 && (
          <text className="trim__note" x={fTip.x + 8} y={fTip.y + 4}>
            sail force
          </text>
        )}
        <text className="trim__note" x={8} y={L.y - 3 * GAP - 10}>
          wind
        </text>
        <text className="trim__note" x={392} y={222} textAnchor="end">
          windward side
        </text>
        <text className="trim__note" x={392} y={18} textAnchor="end">
          leeward side
        </text>
      </svg>
      <figcaption className="trim__panel">
        <label className="range">
          <span className="range__label">
            Sheet <span className="range__ends">eased · trimmed in</span>
          </span>
          <input type="range" min={0} max={36} step={1} value={angle} onChange={(e) => setAngle(Number(e.target.value))} aria-valuetext={`${angle}° to the wind, ${SAYS[flow].name.toLowerCase()}`} />
        </label>
        <p className="trim__state" aria-live="polite">
          <strong>{SAYS[flow].name}.</strong> {SAYS[flow].text}
        </p>
      </figcaption>
    </figure>
  );
}
