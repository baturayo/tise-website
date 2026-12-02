import { useEffect, useMemo, useRef, useState } from 'react';
import { CompassRose } from '../../../components/SeaChart';
import { project, type Pt } from '../../../lib/chart';
import { aegeanChart as M } from '../aegeanChart';
import { between, fitView, type Box } from '../chartView';
import { days, legPath, mainStretch, places, winds, type WindKey } from '../route';

const P = (lat: number, lon: number): Pt => project(M, lon, lat);
const d = (pts: Pt[]) => 'M' + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L');

/**
 * Names on the chart: islands in the sea beside them, the bigger land on it, and the seas in italics.
 * Minor ones are left off when the chart is zoomed out, where they would crowd each other.
 */
const NAMES: { name: string; lat: number; lon: number; kind?: 'island' | 'water'; anchor?: 'start' | 'end'; minor?: boolean }[] = [
  { name: 'Attica', lat: 37.98, lon: 23.9 },
  { name: 'Peloponnese', lat: 37.62, lon: 22.85 },
  { name: 'Evia', lat: 38.06, lon: 24.42 },
  { name: 'Andros', lat: 37.84, lon: 24.86 },
  { name: 'Tinos', lat: 37.6, lon: 25.14 },
  { name: 'Naxos', lat: 37.06, lon: 25.47 },
  { name: 'Salamis', lat: 37.85, lon: 23.43, kind: 'island', anchor: 'end', minor: true },
  { name: 'Aegina', lat: 37.7, lon: 23.575, kind: 'island', anchor: 'start', minor: true },
  { name: 'Kea', lat: 37.57, lon: 24.43, kind: 'island', anchor: 'start' },
  { name: 'Makronisos', lat: 37.72, lon: 24.16, kind: 'island', anchor: 'start', minor: true },
  { name: 'Kythnos', lat: 37.33, lon: 24.49, kind: 'island', anchor: 'start' },
  { name: 'Gyaros', lat: 37.575, lon: 24.72, kind: 'island', minor: true },
  { name: 'Syros', lat: 37.5, lon: 24.98, kind: 'island', anchor: 'start' },
  { name: 'Rinia', lat: 37.385, lon: 25.195, kind: 'island', anchor: 'end', minor: true },
  { name: 'Delos', lat: 37.352, lon: 25.262, kind: 'island', anchor: 'end', minor: true },
  { name: 'Paros', lat: 36.96, lon: 25.17, kind: 'island' },
  { name: 'Antiparos', lat: 36.99, lon: 25.0, kind: 'island', anchor: 'end', minor: true },
  { name: 'Serifos', lat: 37.08, lon: 24.48, kind: 'island', minor: true },
  { name: 'Sifnos', lat: 36.97, lon: 24.76, kind: 'island', anchor: 'start', minor: true },
  { name: 'Saronic Gulf', lat: 37.8, lon: 23.4, kind: 'water', minor: true },
  { name: 'Aegean Sea', lat: 37.9, lon: 25.35, kind: 'water' },
];

/** Where the wind arrows go: open water across the chart. */
const WIND_AT: [number, number][] = [
  [37.82, 24.42],
  [37.6, 23.72],
  [37.5, 24.66],
  [37.27, 24.7],
  [37.3, 25.2],
  [37.6, 25.45],
  [37.18, 24.15],
  [36.98, 24.4],
  [37.06, 23.75],
];

const DAYS = days.map((s) => ({
  step: s,
  d: s.legs.map((l) => d(legPath(l).map((p) => P(p.lat, p.lon)))).join(''),
  badge: (() => {
    const m = mainStretch(s);
    return P((m.from.lat + m.to.lat) / 2, (m.from.lon + m.to.lon) / 2);
  })(),
}));

export const fullChart: Box = { x: 0, y: 0, w: M.width, h: M.height };
export const projectLatLon = P;

/** The coastlines and depths, drawn once for every chart on the page. */
export function AegeanChartDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {/* vector-effect isn't inherited through <use>, so it goes on the shapes themselves */}
        <path id="cy-d200" d={M.depth[200]} vectorEffect="non-scaling-stroke" />
        <path id="cy-d1000" d={M.depth[1000]} vectorEffect="non-scaling-stroke" />
        <path id="cy-land" d={M.land} vectorEffect="non-scaling-stroke" />
      </defs>
    </svg>
  );
}

interface Props {
  /** the part of the chart to show; widened to the window's shape */
  frame: Box;
  /** screen space to keep clear of the frame, for a title over the chart */
  clear?: (W: number, H: number) => { left: number; bottom: number };
  /** room round the frame, in screen pixels, for the names on the chart */
  margin?: number;
  /** the steps whose legs are picked out; none picks out the whole plan */
  active?: string[];
  wind?: WindKey | null;
  /** draw the plan in on load (the hero) */
  drawIn?: boolean;
  /** reduced motion: no moving the frame or drawing in */
  still?: boolean;
  /** one sentence for screen readers, describing what the chart shows */
  label: string;
  id: string;
  className?: string;
}

/**
 * A Mercator chart (put AegeanChartDefs on the page once) of the Saronic Gulf and the northern Cyclades in the style of the blog's paper
 * charts: buff land, blue shallows inside 200 metres, the 1,000 metre line, the plan in pencil and
 * the day being read in magenta. Labels and marks keep their size on screen whatever the zoom.
 */
export function AegeanChart({ frame, clear, margin = 44, active = [], wind = null, drawIn, still, label, id, className }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  // React sets the viewBox once; from then on it is fitted to the window and moved here
  const [initialView] = useState(() => `${frame.x} ${frame.y} ${frame.w} ${frame.h}`);
  const current = useRef<Box | null>(null);
  const raf = useRef(0);
  const target = useRef(frame);
  const clearRef = useRef(clear);
  clearRef.current = clear;

  // the viewBox for the frame in this window, and the size of a screen pixel in chart units
  const viewFor = (b: Box): Box | null => {
    const el = svg.current;
    if (!el || !el.clientWidth) return null;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const c = clearRef.current?.(W, H) ?? { left: 0, bottom: 0 };
    return fitView(b, W, H, c.left, c.bottom, Math.min(margin, W / 8));
  };
  const apply = (v: Box) => {
    const el = svg.current;
    if (!el) return;
    const upp = v.w / (el.clientWidth || 1);
    el.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`);
    el.style.setProperty('--upp', upp.toFixed(4));
    // zoomed out: more than about a third of a kilometre to a screen pixel
    el.toggleAttribute('data-far', upp > 1.25);
  };

  useEffect(() => {
    target.current = frame;
    const to = viewFor(frame);
    if (!to) return;
    cancelAnimationFrame(raf.current);
    const from = current.current;
    if (still || !from) {
      current.current = to;
      apply(to);
      return;
    }
    const t0 = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      // a frame can be stamped a moment before the effect ran: never move backwards
      const k = Math.min(1, Math.max(0, (now - t0) / 650));
      const v = between(from, to, ease(k));
      current.current = v;
      apply(v);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, still]);

  // refit when the window changes shape
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const v = viewFor(target.current);
      if (!v) return;
      cancelAnimationFrame(raf.current);
      current.current = v;
      apply(v);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the hero draws the plan in, one day after another, each day's number as its line arrives, then the way home
  useEffect(() => {
    const el = svg.current;
    if (!el || !drawIn || still) return;
    const legs = [...el.querySelectorAll<SVGPathElement>('.cy-route--plan')];
    const badges = [...el.querySelectorAll<SVGGElement>('.cy-badge')];
    const after = [...el.querySelectorAll<SVGElement>('.cy-route--home, .cy-home-note')];
    const fade = (x: Element, delay: number) =>
      x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay, easing: 'ease-out', fill: 'backwards' });
    const anims = [
      ...legs.map((p, i) =>
        p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: 900,
          delay: 300 + i * 850,
          easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
          fill: 'backwards',
        }),
      ),
      ...badges.map((b, i) => fade(b, 300 + i * 850 + 450)),
      ...after.map((x) => fade(x, 300 + legs.length * 850 + 200)),
    ];
    return () => anims.forEach((a) => a.cancel());
  }, [drawIn, still]);

  const grid = useMemo(() => {
    const lines: string[] = [];
    for (let lon = 22; lon <= 27; lon += 0.5) {
      const a = P(39, lon);
      const b = P(35.8, lon);
      lines.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}V${b.y.toFixed(1)}`);
    }
    for (let lat = 36; lat <= 39; lat += 0.5) {
      const a = P(lat, 21.8);
      const b = P(lat, 27);
      lines.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}H${b.x.toFixed(1)}`);
    }
    return lines.join('');
  }, []);

  const rose = P(37.04, 23.9);
  const anyActive = active.length > 0;
  const w = wind ? winds[wind] : null;
  // arrows point downwind, from the middle of the wind's range
  const downwind = w ? (w.from[0] + w.from[1]) / 2 + 180 : 0;
  const home = DAYS.find((x) => !x.step.planned)!;
  const homeNote = P(37.24, 24.62);

  return (
    <div className={`pc cy-chart${still ? ' is-still' : ''}${className ? ` ${className}` : ''}`}>
      <svg
        ref={svg}
        className="pc__svg"
        viewBox={initialView}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-labelledby={`${id}-title`}
      >
        <title id={`${id}-title`}>{label}</title>
        <rect className="pc__shoal" x={-1500} y={-1500} width={4000} height={4000} />
        <use href="#cy-d200" className="pc__deep" />
        <use href="#cy-d200" className="pc__contour pc__contour--0" />
        <use href="#cy-d1000" className="pc__contour pc__contour--1" />
        <path className="pc__grid" d={grid} />
        <use href="#cy-land" className="pc__land" />
        <CompassRose className="pc__rose" x={rose.x - 55} y={rose.y - 55} size={110} />

        {NAMES.map((n) => {
          const p = P(n.lat, n.lon);
          return (
            <text
              key={n.name}
              className={`pc__name${n.kind === 'water' ? ' pc__name--water' : ''}${n.kind === 'island' ? ' pc__name--island' : ''}${n.minor ? ' cy-minor' : ''}`}
              x={p.x}
              y={p.y}
              textAnchor={n.anchor ?? 'middle'}
            >
              {n.name}
            </text>
          );
        })}

        {w && (
          <g className="cy-wind" aria-hidden="true">
            {WIND_AT.map(([lat, lon]) => {
              const p = P(lat, lon);
              return (
                <g key={`${lat},${lon}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
                  <g className="cy-wind__arrow" style={{ ['--dir' as string]: `${downwind}deg` }}>
                    <path d="M0,14 L0,-12" />
                    <path className="cy-wind__head" d="M-5,-6 L0,-14 L5,-6 Z" />
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {DAYS.map(({ step, d: path }) => {
          const on = anyActive ? active.includes(step.id) : step.planned;
          return (
            <path
              key={step.id}
              className={`cy-route cy-route--${step.planned ? 'plan' : 'home'}${on ? ' is-on' : ''}${anyActive && !on ? ' is-dim' : ''}`}
              d={path}
              pathLength={step.planned ? 1 : undefined}
            />
          );
        })}

        {DAYS.filter((x) => x.step.day).map(({ step, badge }) => (
          <g key={step.id} transform={`translate(${badge.x.toFixed(1)} ${badge.y.toFixed(1)})`} aria-hidden="true">
            <g className={`cy-badge${anyActive && !active.includes(step.id) ? ' is-dim' : ''}`}>
              <circle r={9} />
              <text y={3.6} textAnchor="middle">
                {step.day}
              </text>
            </g>
          </g>
        ))}
        <text
          className={`pc__note-text pc__note-text--right cy-home-note cy-minor${anyActive && !active.includes(home.step.id) ? ' is-dim' : ''}`}
          x={homeNote.x}
          y={homeNote.y}
          aria-hidden="true"
        >
          way home, sample route
        </text>

        {Object.values(places).map((pl) => {
          const p = P(pl.lat, pl.lon);
          return (
            <g key={pl.id} className={`pc__port${pl.id === 'merichas' ? ' cy-port--home' : ''}`}>
              <path className="pc__port-mark" d={`M${p.x},${p.y}h0.001`} />
              <text className={`pc__port-name${pl.side === 'right' ? ' pc__port-name--right' : ''}`} x={p.x} y={p.y}>
                {pl.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
