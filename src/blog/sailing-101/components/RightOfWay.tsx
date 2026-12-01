import { useState } from 'react';
import { scenarios, type Vessel } from '../content';
import { MotorBoat, WindArrow, Yacht } from './Yacht';

const rad = (d: number) => (d * Math.PI) / 180;

function Craft({ v }: { v: Vessel }) {
  const ahead = { x: v.x + 104 * Math.sin(rad(v.heading)), y: v.y - 104 * Math.cos(rad(v.heading)) };
  const kind = v.kind === 'sail' ? 'under sail' : v.kind === 'power' ? 'motor boat' : 'motoring';
  return (
    <g className="row__craft">
      <line className="row__course" x1={v.x} y1={v.y} x2={ahead.x} y2={ahead.y} />
      {v.kind === 'power' ? <MotorBoat heading={v.heading} x={v.x} y={v.y} scale={0.72} /> : <Yacht heading={v.heading} x={v.x} y={v.y} scale={0.72} sails={v.kind === 'sail'} />}
      {/* the name goes astern, out of the way of her course */}
      <text className="row__label" x={v.tag?.x ?? Math.max(-118, Math.min(118, v.x))} y={v.tag?.y ?? (Math.cos(rad(v.heading)) >= 0 ? v.y + 44 : v.y - 34)} textAnchor="middle">
        {v.label}
        <tspan className="row__kind"> {kind}</tspan>
      </text>
    </g>
  );
}

/** Who gives way? Five situations from the rules of the road, one at a time. */
export function RightOfWay() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<('A' | 'B' | null)[]>(() => scenarios.map(() => null));
  const s = scenarios[i];
  const choice = picked[i];
  const right = picked.filter((p, k) => p === scenarios[k].answer).length;
  const done = picked.every(Boolean);
  const pick = (who: 'A' | 'B') => setPicked((all) => all.map((p, k) => (k === i ? who : p)));

  return (
    <figure className="row">
      <div className="row__stage">
        <svg className="row__svg" viewBox="-160 -128 320 256" role="img" aria-labelledby="row-title">
          <title id="row-title">
            {`${s.title}: ${s.setup}`}
          </title>
          <rect className="row__water" x={-160} y={-128} width={320} height={256} />
          <WindArrow x={-136} y={-96} length={26} />
          {s.vessels.map((v) => (
            <g key={v.label} className={choice && v.label === s.answer ? 'row__giveway' : undefined}>
              {choice && v.label === s.answer && <circle className="row__ring" cx={v.x} cy={v.y} r={42} />}
              <Craft v={v} />
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="row__panel">
        <p className="row__count">
          {i + 1} of {scenarios.length} · {s.title}
        </p>
        <p className="row__setup">{s.setup}</p>
        <p className="row__q">Who gives way?</p>
        <div className="row__answers">
          {(['A', 'B'] as const).map((who) => (
            <button
              key={who}
              type="button"
              className={`btn-line${choice === who ? (who === s.answer ? ' is-right' : ' is-wrong') : ''}`}
              aria-pressed={choice === who}
              onClick={() => pick(who)}
            >
              {who} gives way
            </button>
          ))}
        </div>
        <p className="row__why" aria-live="polite">
          {choice && (
            <>
              <strong>{choice === s.answer ? 'Right.' : `No: ${s.answer} gives way.`}</strong> {s.why}
            </>
          )}
        </p>
        <div className="row__nav">
          <button type="button" className="btn-text" disabled={i === 0} onClick={() => setI(i - 1)}>
            Previous
          </button>
          <ol className="row__dots" aria-label="Situations">
            {scenarios.map((sc, k) => (
              <li key={sc.title}>
                <button
                  type="button"
                  className={`row__dot${k === i ? ' is-here' : ''}${picked[k] ? (picked[k] === sc.answer ? ' is-right' : ' is-wrong') : ''}`}
                  aria-label={`${k + 1}: ${sc.title}`}
                  aria-current={k === i ? 'step' : undefined}
                  onClick={() => setI(k)}
                />
              </li>
            ))}
          </ol>
          <button type="button" className="btn-text" disabled={i === scenarios.length - 1} onClick={() => setI(i + 1)}>
            Next
          </button>
        </div>
        {done && (
          <p className="row__score">
            {right} of {scenarios.length} right.{' '}
            <button
              type="button"
              className="btn-text"
              onClick={() => {
                setPicked(scenarios.map(() => null));
                setI(0);
              }}
            >
              Start again
            </button>
          </p>
        )}
      </figcaption>
    </figure>
  );
}
