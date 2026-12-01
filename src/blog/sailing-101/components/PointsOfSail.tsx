import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from '../../../hooks/motion';
import { offTheWind, POINTS, pointOfSail, turn, type SailState, type Tack } from '../sailing';
import { WindArrow, Yacht } from './Yacht';

const R = 128;
const NO_GO = POINTS[1].from;
const rad = (d: number) => (d * Math.PI) / 180;
const on = (h: number, r: number) => ({ x: r * Math.sin(rad(h)), y: -r * Math.cos(rad(h)) });
/** The short way round from one heading to another, in degrees (−180 to 180). */
const shortest = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Where the labels go round the dial, on the port-tack side; mirrored for starboard tack. */
const MARKS: { h: number; name: string }[] = [
  { h: 45, name: 'Close hauled' },
  { h: 67, name: 'Close reach' },
  { h: 90, name: 'Beam reach' },
  { h: 135, name: 'Broad reach' },
];

const SAY_EVENT = {
  tack: (t: Tack) =>
    `Tacked: the bow passed through the wind and the sails crossed to the other side. You’re on ${t} tack now. Crew: listen for the call, confirm you’re ready, stay clear of the boom and handle the sheets as directed.`,
  gybe: (t: Tack) =>
    `Gybed: the stern passed through the wind and the boom swung right across the boat. You’re on ${t} tack now. Keep your head down and clear of the boom.`,
};

/**
 * The points of sail: a yacht in the middle of a dial with the wind from the top. Steer her by
 * dragging round the dial, with the slider, or by picking a point of sail; tack and gybe to change
 * the side the wind comes over.
 */
export function PointsOfSail() {
  const still = useReducedMotion();
  const [st, setSt] = useState<SailState>({ heading: 90, tack: 'port' });
  const [event, setEvent] = useState<string | null>(null);
  const stRef = useRef(st);
  const raf = useRef(0);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const go = (heading: number) => {
    const r = turn(stRef.current, Math.round(heading));
    stRef.current = r.state;
    setSt(r.state);
    if (r.event) setEvent(SAY_EVENT[r.event](r.state.tack));
  };

  /** Turns the boat by `delta` degrees, the way given: animated, or in two steps for reduced motion. */
  const sweep = (delta: number) => {
    cancelAnimationFrame(raf.current);
    const from = stRef.current.heading;
    if (still || Math.abs(delta) < 1) {
      go(from + delta / 2);
      go(from + delta);
      return;
    }
    const duration = clamp(Math.abs(delta) * 9, 350, 1700);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      go(from + delta * eased);
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const tack = () => {
    const { heading, tack: side } = stRef.current;
    const off = offTheWind(heading);
    const through = off + clamp(off, 45, 90);
    sweep(side === 'port' ? -through : through);
  };
  const gybe = () => {
    const { heading, tack: side } = stRef.current;
    const off = offTheWind(heading);
    const through = 180 - off + (180 - clamp(off, 110, 160));
    sweep(side === 'port' ? through : -through);
  };
  const steerTo = (h: number) => sweep(shortest(stRef.current.heading, h));

  const headingAt = (e: PointerEvent) => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return (Math.atan2(p.x, -p.y) * 180) / Math.PI;
  };
  const onDown = (e: PointerEvent<SVGCircleElement>) => {
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    const h = headingAt(e);
    if (h !== null) go(h);
  };
  const onMove = (e: PointerEvent<SVGCircleElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const h = headingAt(e);
    if (h !== null) go(h);
  };
  const onKey = (h: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      steerTo(h);
    }
  };

  const point = pointOfSail(st.heading);
  const off = Math.round(offTheWind(st.heading));
  const course = on(st.heading, R - 4);
  const wedgeA = on(-NO_GO, R);
  const wedgeB = on(NO_GO, R);
  const labels = [
    ...MARKS.map((m) => ({ ...m, side: 1 })),
    ...MARKS.map((m) => ({ h: 360 - m.h, name: m.name, side: -1 })),
    { h: 180, name: 'Running', side: 0 },
  ];

  return (
    <figure className="pos">
      <svg ref={svg} className="pos__svg" viewBox="-215 -188 430 358" role="img" aria-labelledby="pos-title">
        <title id="pos-title">
          {`The points of sail. The yacht is ${off}° off the wind, ${point.name.toLowerCase()}, on ${st.tack} tack.`}
        </title>
        <path className="pos__nogo" d={`M0,0 L${wedgeA.x},${wedgeA.y} A${R},${R} 0 0 1 ${wedgeB.x},${wedgeB.y} Z`} />
        <circle className="pos__ring" r={R} />
        {Array.from({ length: 36 }, (_, i) => {
          const a = on(i * 10, R);
          const b = on(i * 10, R - (i % 9 === 0 ? 10 : 5));
          return <line key={i} className="pos__tick" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        <text className="pos__nogo-label" x={0} y={-R + 26} textAnchor="middle">
          No-go zone
        </text>
        <text className="pos__tack" x={-205} y={-150}>
          Starboard tack
        </text>
        <text className="pos__tack" x={205} y={-150} textAnchor="end">
          Port tack
        </text>
        <WindArrow x={0} y={-166} length={26} />
        <line className="pos__course" x1={0} y1={0} x2={course.x} y2={course.y} />
        <circle className="pos__hit" r={R} onPointerDown={onDown} onPointerMove={onMove} />
        <Yacht heading={st.heading} tack={st.tack} scale={1.25} className="pos__yacht" />
        {labels.map((l) => {
          const p = on(l.h, R + 12);
          const active = pointOfSail(l.h).key === point.key && (l.side === 0 || (l.side === 1) === (st.tack === 'port'));
          return (
            <text
              key={`${l.h}`}
              className={`pos__point${active ? ' is-active' : ''}`}
              x={p.x}
              y={p.y + (l.side === 0 ? 16 : 4)}
              textAnchor={l.side === 1 ? 'start' : l.side === -1 ? 'end' : 'middle'}
              role="button"
              tabIndex={0}
              aria-label={`Steer to ${l.name.toLowerCase()}${l.side === 0 ? '' : `, ${l.side === 1 ? 'port' : 'starboard'} tack`}`}
              onClick={() => steerTo(l.h)}
              onKeyDown={onKey(l.h)}
            >
              {l.name}
            </text>
          );
        })}
      </svg>
      <figcaption className="pos__panel">
        <p className="pos__name">{point.name}</p>
        <p className="pos__facts">
          {off}° off the wind · {st.tack} tack
        </p>
        <p className="pos__trim">{point.trim}</p>
        <p className="pos__side">
          {point.key === 'no-go'
            ? 'The sails flap on the centreline: they can’t fill from either side.'
            : `The wind comes over the ${st.tack} side, so the boom is out to ${st.tack === 'port' ? 'starboard' : 'port'}.`}
        </p>
        <label className="range">
          <span className="range__label">Steer</span>
          <input
            type="range"
            min={0}
            max={355}
            step={5}
            value={(Math.round(st.heading / 5) * 5) % 360}
            onChange={(e) => {
              cancelAnimationFrame(raf.current);
              go(Number(e.target.value));
            }}
            aria-valuetext={`${off}° off the wind, ${point.name.toLowerCase()}, ${st.tack} tack`}
          />
        </label>
        <div className="pos__buttons">
          <button type="button" className="btn-line" onClick={tack}>
            Tack
          </button>
          <button type="button" className="btn-line" onClick={gybe}>
            Gybe
          </button>
        </div>
        <p className={`pos__event${event ? ' is-on' : ''}`} aria-live="polite">
          {event ?? 'Drag the yacht round the dial, or pick a point of sail. Then try a tack and a gybe.'}
        </p>
      </figcaption>
    </figure>
  );
}
