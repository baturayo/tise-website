import { useEffect, useLayoutEffect, useRef } from 'react';
import { CompassRose } from '../../../components/SeaChart';
import { places, type PlaceId } from '../content';
import { fitBox, type Box } from '../gokova';
import { P, drawnAt, graticule, land, legs, route, unitsPerMile } from '../gulf';

/** The coastline, drawn once and used by every chart of the gulf on the page. */
export function GulfDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <path id="gk-land" d={land} />
      </defs>
    </svg>
  );
}

interface Props {
  /** the frame to show; it is widened to the shape of the window */
  box: Box;
  /** the day picked out (0-based), or none for the whole plan */
  active?: number | null;
  /** draw the plan in, day by day, on load */
  drawIn?: boolean;
  /** screen pixels kept clear on the left for the title, on wide screens */
  clearLeft?: number;
  /** reduced motion: no moving the frame, no drawing in */
  still: boolean;
  /** a compass rose, on the chart of the whole gulf */
  rose?: boolean;
  /** what the chart shows, for screen readers; empty when the page says it in words alongside */
  label: string;
  className?: string;
}

const WATER = P(36.872, 27.62);
const ROSE = P(36.83, 27.45);
const SCALE = P(36.822, 27.7);

/**
 * A chart of the Gulf of Gökova in the style of a paper chart: buff land, chart-white water, the
 * plan in magenta from bay to bay. Names and marks keep their size on screen at any zoom.
 */
export function GulfChart({ box, active = null, drawIn, clearLeft = 0, still, rose, label, className }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const current = useRef<Box>({ ...box });
  const target = useRef<Box>({ ...box });
  const raf = useRef(0);

  // a frame on the screen: room for the title on the left of a wide chart, then the window's shape
  const apply = (b: Box) => {
    const el = svg.current;
    if (!el) return;
    const W = el.clientWidth || 1;
    const H = el.clientHeight || 1;
    let frame = b;
    if (clearLeft && W > 900) {
      const k = clearLeft / (W - clearLeft);
      frame = { x: b.x - b.w * k, y: b.y, w: b.w * (1 + k), h: b.h };
    }
    const f = fitBox(frame, W, H);
    el.setAttribute('viewBox', `${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.w.toFixed(2)} ${f.h.toFixed(2)}`);
    el.style.setProperty('--upp', (f.w / W).toFixed(4));
  };

  const tick = () => {
    const c = current.current;
    const t = target.current;
    let moving = false;
    for (const key of ['x', 'y', 'w', 'h'] as const) {
      const d = t[key] - c[key];
      if (Math.abs(d) > 0.02) moving = true;
      c[key] += d * 0.14;
    }
    apply(c);
    raf.current = moving ? requestAnimationFrame(tick) : 0;
  };

  // follow the frame: glide to it, or jump with reduced motion
  useEffect(() => {
    target.current = { ...box };
    if (still) {
      current.current = { ...box };
      apply(box);
      return;
    }
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, still]);

  useEffect(() => {
    apply(current.current);
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => apply(current.current));
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the plan draws itself in, a day at a time, before the page is shown
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el || !drawIn || still) return;
    const paths = [...el.querySelectorAll<SVGPathElement>('.gk-chart__leg')];
    const anims = paths.map((p, i) => {
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
      return p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 650,
        delay: 500 + i * 420,
        easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
        fill: 'forwards',
      });
    });
    return () => anims.forEach((a) => a.cancel());
  }, [drawIn, still]);

  const day = active === null ? null : legs[active].day;
  const others = new Set<PlaceId>(day?.others ?? []);
  const state = (i: number) => (active === null ? 'plan' : i < active ? 'done' : i === active ? 'now' : 'next');

  return (
    <div className={`gk-chart${className ? ` ${className}` : ''}`}>
      <svg
        ref={svg}
        className="gk-chart__svg"
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        preserveAspectRatio="xMidYMid meet"
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        <rect className="gk-chart__sea" x={-400} y={-400} width={1600} height={1200} />
        <path className="gk-chart__grid" d={graticule} />
        <use href="#gk-land" className="gk-chart__band" />
        <use href="#gk-land" className="gk-chart__land" />
        {rose && <CompassRose className="gk-chart__rose" x={ROSE.x - 22} y={ROSE.y - 22} size={44} />}
        <text className="gk-chart__water" x={WATER.x} y={WATER.y} textAnchor="middle">
          Gulf of Gökova
        </text>
        <g className="gk-chart__scale" transform={`translate(${SCALE.x} ${SCALE.y})`}>
          <path d={`M0,0h${(5 * unitsPerMile).toFixed(2)}`} />
          <path className="gk-chart__scale-half" d={`M0,0h${(2.5 * unitsPerMile).toFixed(2)}`} />
          <text x={(2.5 * unitsPerMile).toFixed(2)} y={0}>
            5 miles
          </text>
        </g>

        {legs.map((leg, i) => (
          <path
            key={leg.day.n}
            className={`gk-chart__leg gk-chart__leg--${state(i)}`}
            d={leg.d}
            pathLength={drawIn ? 1 : undefined}
          />
        ))}
        {legs.map((leg, i) => (
          <g key={leg.day.n} className={`gk-chart__day gk-chart__day--${state(i)}`} transform={`translate(${leg.mid.x.toFixed(2)} ${leg.mid.y.toFixed(2)})`}>
            <path className="gk-chart__day-dot" d="M0,0h0.001" />
            <text className="gk-chart__day-n">{leg.day.n}</text>
          </g>
        ))}

        {[...others].map((id) => (
          <Mark key={id} id={id} kind="other" />
        ))}
        {route.map((id) => (
          <Mark key={id} id={id} kind={day && (id === day.to || id === day.from) ? (id === day.to ? 'to' : 'from') : 'stop'} />
        ))}
      </svg>
    </div>
  );
}

function Mark({ id, kind }: { id: PlaceId; kind: 'stop' | 'from' | 'to' | 'other' }) {
  const p = drawnAt[id];
  const place = places[id];
  return (
    <g className={`gk-chart__place gk-chart__place--${kind}`} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`}>
      <path className="gk-chart__mark" d="M0,0h0.001" />
      {kind === 'other' && <path className="gk-chart__hole" d="M0,0h0.001" />}
      <text className={`gk-chart__name gk-chart__name--${place.side}`}>{place.short ?? place.name}</text>
    </g>
  );
}
