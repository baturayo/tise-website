import { useEffect, useRef, useState } from 'react';
import { sternTo } from '../gokova';

const LINE = 50; // the stern line, from the briefing
// the drawing's width: narrower on a phone, so that it is drawn bigger there
const WIDE = 640;
const NARROW = 400;
const X0 = 46; // the water's edge
const Y = 96; // the boat's centreline

interface Step {
  title: string;
  /** where the stern is, from the shore (m) */
  stern: (p: Plan) => number;
  text: (p: Plan) => string;
  anchored?: boolean;
  ashore?: boolean;
}

type Plan = ReturnType<typeof sternTo> & { shore: number; length: number; depth: number };

const STEPS: Step[] = [
  {
    title: 'Line up',
    stern: (p) => (p.startAstern[0] + p.startAstern[1]) / 2,
    text: (p) =>
      `Engine on, sails down, the stern line ready. Bring her head to wind on the line between the point ashore and the place for the anchor, in neutral, and let her stop ${p.startAstern[0]}–${p.startAstern[1]} m out: two or three boat lengths beyond that place.`,
  },
  {
    title: 'Astern',
    stern: (p) => p.anchorAt,
    text: () => 'Go astern towards the point ashore at 1,500–2,000 rpm, 2–3 knots. Before you reach the place, lower the anchor to 1–2 m off the bottom.',
  },
  {
    title: 'Let go',
    stern: (p) => p.anchorAt - p.length,
    anchored: true,
    text: (p) => `With the bow over the place, ${p.anchorAt} m from the shore, let the chain run, but not all of it. Watch the marks on the chain, and keep the helm told with hand signals: the boat and the chain must keep pace.`,
  },
  {
    title: 'Is it holding?',
    stern: (p) => p.anchorAt - 1.6 * p.length,
    anchored: true,
    text: () => 'Neutral, stop the chain and lock the windlass, then go astern again. If she doesn’t move and the chain comes bar-taut, the anchor is holding.',
  },
  {
    title: 'Pay out',
    stern: (p) => p.shore + p.length,
    anchored: true,
    text: (p) =>
      `Release the windlass and go on astern at half speed, paying out chain to ${p.chainMin}–${p.chainBetter[0]} m, five or six times the depth. A boat length short of your spot, neutral: let her stop. The chain should leave the water at 30–40°.`,
  },
  {
    title: 'Line ashore',
    stern: (p) => p.shore,
    anchored: true,
    ashore: true,
    text: () => 'Check the chain, the depth and the distance. All well, the line handler takes the stern line ashore, by dinghy or swimming, and ties it round a rock, a bollard or a tree with a bowline. The boat’s end goes on a cleat.',
  },
  {
    title: 'All fast',
    stern: (p) => p.shore,
    anchored: true,
    ashore: true,
    text: () => 'Check the depth, the swinging room and the angle of the chain, then stop the engine. Make sure she isn’t dragging: take bearings, keep checking the position, and set a depth alarm on the GPS (3 m, say).',
  },
];

function Range({ label, value, unit, min, max, step, onChange }: { label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <label className="range">
      <span className="range__label">
        {label}{' '}
        <output>
          {value} {unit}
        </output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={`${value} ${unit}`} />
    </label>
  );
}

/** Anchoring stern-to with a line ashore, by the briefing's numbers: set the boat and the bay, then go through it step by step. */
export function SternTo({ still }: { still: boolean }) {
  const [shore, setShore] = useState(20);
  const [length, setLength] = useState(12);
  const [depth, setDepth] = useState(8);
  const [chain, setChain] = useState(60);
  const [at, setAt] = useState(0);
  const fig = useRef<HTMLElement>(null);
  const [W, setW] = useState(WIDE);
  useEffect(() => {
    const el = fig.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth < 560 ? NARROW : WIDE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const plan: Plan = { ...sternTo({ shore, length, depth, chain, line: LINE }), shore, length, depth };
  const step = STEPS[at];

  // metres to the drawing: everything from the shore to beyond where she starts going astern
  const span = plan.startAstern[1] + length + 6;
  const s = (W - X0 - 14) / span;
  const x = (m: number) => X0 + m * s;
  const stern = step.stern(plan);
  const L = length * s;
  const B = Math.max(9, L * 0.3);
  const anchorX = x(plan.anchorAt);
  const tick = span > 120 ? 20 : 10;

  return (
    <figure ref={fig} className={`gk-stern${still ? ' is-still' : ''}`}>
      <svg className="gk-stern__svg" viewBox={`0 0 ${W} 200`} role="img" aria-labelledby="gk-stern-title">
        <title id="gk-stern-title">{`Stern-to with a line ashore, seen from above. Step ${at + 1}, ${step.title.toLowerCase()}: the stern ${Math.round(stern)} m from the shore, the anchor ${plan.anchorAt} m out.`}</title>
        <rect className="gk-stern__water" x={0} y={0} width={W} height={200} />
        <path className="gk-stern__land" d={`M0,0 H${X0 - 6} L${X0},26 L${X0 - 8},52 L${X0 + 2},78 L${X0 - 6},110 L${X0 + 1},138 L${X0 - 7},168 L${X0 - 2},200 H0 Z`} />
        <g className="gk-stern__tree" transform={`translate(${X0 - 20} ${Y})`}>
          <circle r={11} />
          <circle r={3} className="gk-stern__trunk" />
        </g>
        <text className="gk-stern__note" x={6} y={190}>
          shore
        </text>

        {/* where she starts going astern, and where the anchor goes */}
        <rect className="gk-stern__start" x={x(plan.startAstern[0])} y={Y - 34} width={x(plan.startAstern[1]) - x(plan.startAstern[0])} height={68} />
        <text className="gk-stern__note" x={(x(plan.startAstern[0]) + x(plan.startAstern[1])) / 2} y={Y - 40} textAnchor="middle">
          start astern
        </text>
        {step.anchored ? (
          <g className="gk-stern__anchor" transform={`translate(${anchorX} ${Y})`}>
            <path d="M0,-9 V8 M-7,2 Q0,12 7,2 M-4,-5 H4" />
            <circle cy={-11} r={2.4} />
          </g>
        ) : (
          <circle className="gk-stern__spot" cx={anchorX} cy={Y} r={8} />
        )}
        <text className="gk-stern__note gk-stern__note--anchor" x={anchorX} y={Y + 26} textAnchor="middle">
          anchor
        </text>

        {/* the chain from the bow to the anchor, and the line ashore */}
        {step.anchored && <line className="gk-stern__chain" x1={x(stern + length) - 2} y1={Y} x2={anchorX} y2={Y} />}
        {step.ashore && <path className="gk-stern__line" d={`M${x(stern) + 1},${Y - 3} Q${(X0 + x(stern)) / 2},${Y - 14} ${X0 - 20},${Y}`} />}

        <g className="gk-stern__boat" style={{ transform: `translateX(${x(stern).toFixed(1)}px)` }}>
          <path className="gk-stern__hull" d={`M0,${Y - B / 2 + 2} Q0,${Y - B / 2} 3,${Y - B / 2} L${L * 0.6},${Y - B / 2} Q${L * 0.92},${Y - B / 2 + 1} ${L},${Y} Q${L * 0.92},${Y + B / 2 - 1} ${L * 0.6},${Y + B / 2} L3,${Y + B / 2} Q0,${Y + B / 2} 0,${Y + B / 2 - 2} Z`} />
          <circle className="gk-stern__mast" cx={L * 0.55} cy={Y} r={2.2} />
          <line className="gk-stern__cockpit" x1={L * 0.12} y1={Y} x2={L * 0.36} y2={Y} />
        </g>

        {/* measured from the shore */}
        <line className="gk-stern__axis" x1={X0} y1={160} x2={W - 14} y2={160} />
        {Array.from({ length: Math.floor(span / tick) + 1 }, (_, i) => i * tick).map((m) => (
          <g key={m}>
            <line className="gk-stern__tick" x1={x(m)} y1={160} x2={x(m)} y2={165} />
            <text className="gk-stern__m" x={x(m)} y={178} textAnchor="middle">
              {m}
            </text>
          </g>
        ))}
        <text className="gk-stern__m" x={W - 14} y={194} textAnchor="end">
          metres from the shore
        </text>
      </svg>

      <div className="gk-stern__steps">
        <ol className="gk-stern__list">
          {STEPS.map((st, i) => (
            <li key={st.title}>
              <button type="button" className="gk-stern__step" aria-pressed={i === at} onClick={() => setAt(i)}>
                <span className="gk-stern__n">{i + 1}</span> {st.title}
              </button>
            </li>
          ))}
        </ol>
        <p className="gk-stern__text" aria-live="polite">
          {step.text(plan)}
        </p>
        <div className="gk-stern__nav">
          <button type="button" className="btn-text" disabled={at === 0} onClick={() => setAt(at - 1)}>
            ← Back
          </button>
          <button type="button" className="btn-text" disabled={at === STEPS.length - 1} onClick={() => setAt(at + 1)}>
            Next step →
          </button>
        </div>
      </div>

      <figcaption className="gk-stern__panel">
        <div className="gk-stern__ranges">
          <Range label="Stern to the shore" value={shore} unit="m" min={5} max={60} step={1} onChange={setShore} />
          <Range label="Boat length" value={length} unit="m" min={8} max={16} step={0.5} onChange={setLength} />
          <Range label="Depth at the anchor" value={depth} unit="m" min={3} max={20} step={1} onChange={setDepth} />
          <Range label="Chain aboard" value={chain} unit="m" min={30} max={100} step={5} onChange={setChain} />
        </div>
        <dl className="gk-stern__sums" aria-live="polite">
          <div>
            <dt>Anchor</dt>
            <dd>
              {plan.anchorAt} m from the shore: the stern’s {shore} m and four boat lengths
            </dd>
          </div>
          <div>
            <dt>Chain</dt>
            <dd>
              at least {plan.chainMin} m, five times the depth; {plan.chainBetter[0]}–{plan.chainBetter[1]} m is better
            </dd>
          </div>
          <div className={plan.chainEnough ? undefined : 'is-warn'}>
            <dt>Aboard</dt>
            <dd>
              {chain} m of chain is {plan.chainEnough ? 'enough' : 'not enough'}: at five times the depth it reaches {plan.deepest} m deep
            </dd>
          </div>
          <div className={plan.lineReaches ? undefined : 'is-warn'}>
            <dt>Stern line</dt>
            <dd>{plan.lineReaches ? `the ${LINE} m line reaches the shore` : `${shore} m is too far for the ${LINE} m line`}</dd>
          </div>
        </dl>
      </figcaption>
    </figure>
  );
}
