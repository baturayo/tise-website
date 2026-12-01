import { useState } from 'react';
import { parts, type PartKey } from '../content';

/** Each part's shape on the side view, and where its name goes. Bow to the right. */
const SHAPES: Record<PartKey, { d: string; line?: boolean; label: [number, number, 'start' | 'end' | 'middle'] }> = {
  stern: { d: 'M64,194 L112,193 L106,216 L96,216 L70,206 Z', label: [60, 236, 'start'] },
  bow: { d: 'M326,191 L372,190 L350,216 L320,219 Z', label: [380, 236, 'end'] },
  mast: { d: 'M222,190 L222,24', line: true, label: [232, 18, 'start'] },
  boom: { d: 'M222,167 L104,165', line: true, label: [96, 160, 'end'] },
  mainsail: { d: 'M218,30 L218,163 L108,162 Q146,94 218,30 Z', label: [150, 112, 'end'] },
  jib: { d: 'M227,46 L358,183 Q300,185 250,176 Q238,110 227,46 Z', label: [300, 120, 'start'] },
  keel: { d: 'M204,221 L236,221 L230,262 L242,266 L242,276 L190,276 L190,266 L202,262 Z', label: [252, 272, 'start'] },
  rudder: { d: 'M104,216 L117,217 L115,256 L102,251 Z', label: [94, 254, 'end'] },
  halyard: { d: 'M218,31 C219,20 230,20 230,30 L230,186', line: true, label: [240, 64, 'start'] },
  sheet: { d: 'M250,176 L156,186 M124,165 L128,190', line: true, label: [196, 206, 'middle'] },
  winch: { d: 'M148,180 h11 v9 h-11 Z', label: [150, 172, 'end'] },
};

/** Drawn first to last, so the sails sit behind the spars and lines. */
const ORDER: PartKey[] = ['mainsail', 'jib', 'keel', 'rudder', 'stern', 'bow', 'mast', 'boom', 'halyard', 'sheet', 'winch'];

/** A yacht from the side, bow to the right: pick a part, by name or on the drawing, to see what it is. */
export function BoatParts() {
  const [active, setActive] = useState<PartKey>('bow');
  const part = parts.find((p) => p.key === active)!;
  const [lx, ly, anchor] = SHAPES[active].label;

  return (
    <figure className="parts">
      <svg className="parts__svg" viewBox="40 0 360 290" role="img" aria-labelledby="parts-title">
        <title id="parts-title">{`A sailing yacht from the side, with the ${part.name.toLowerCase()} picked out`}</title>
        <path className="parts__hull" d="M64,194 L372,190 L350,216 C300,224 150,224 96,216 L70,206 Z" />
        <line className="parts__stay" x1={222} y1={30} x2={368} y2={190} />
        <line className="parts__stay" x1={222} y1={26} x2={68} y2={194} />
        {ORDER.map((key) => {
          const s = SHAPES[key];
          return (
            <g key={key} className={`parts__part parts__part--${key}${key === active ? ' is-active' : ''}`} onClick={() => setActive(key)}>
              <path className={s.line ? 'parts__line' : 'parts__shape'} d={s.d} />
              {s.line && <path className="parts__hit" d={s.d} />}
            </g>
          );
        })}
        <path className="parts__sea" d="M40,212 H400 V290 H40 Z" />
        <path className="parts__wave" d="M40,212 q10,-4 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0" />
        <text className="parts__label" x={lx} y={ly} textAnchor={anchor}>
          {part.name}
        </text>
      </svg>
      <figcaption className="parts__side">
        <ul className="parts__list" aria-label="Parts of the boat">
          {parts.map((p) => (
            <li key={p.key}>
              <button type="button" className="chip" aria-pressed={p.key === active} onClick={() => setActive(p.key)}>
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="parts__card" aria-live="polite">
          <p className="parts__name">{part.name}</p>
          <p className="parts__text">{part.text}</p>
        </div>
      </figcaption>
    </figure>
  );
}
