import { useState } from 'react';
import { HULL } from './Yacht';

const YS = [62, 146, 230];

function Can({ x, y }: { x: number; y: number }) {
  return <rect className="lat__can" x={x - 7} y={y - 9} width={14} height={18} rx={1.5} />;
}
function Cone({ x, y }: { x: number; y: number }) {
  return <path className="lat__cone" d={`M${x - 8},${y + 9} L${x},${y - 11} L${x + 8},${y + 9} Z`} />;
}

/**
 * A channel into harbour in IALA Region A: red cans to port and green cones to starboard, coming in
 * from sea in the direction of buoyage. Turn the boat round to leave, and they swap sides.
 */
export function LateralMarks() {
  const [leaving, setLeaving] = useState(false);
  return (
    <figure className="lat">
      <svg className="lat__svg" viewBox="0 0 360 320" role="img" aria-labelledby="lat-title">
        <title id="lat-title">
          A buoyed channel between the harbour, at the top, and the open sea. Red cans line the left bank and green cones the right. A yacht in
          the channel is {leaving ? 'leaving harbour, heading out to sea' : 'coming in from sea'}.
        </title>
        <rect className="lat__water" width={360} height={320} />
        <path className="lat__land" d="M0,0 H98 C88,60 106,120 96,180 C90,222 70,248 38,266 L0,280 Z" />
        <path className="lat__land" d="M360,0 H262 C272,60 254,120 264,180 C270,222 290,248 322,266 L360,280 Z" />
        <text className="lat__place" x={180} y={24} textAnchor="middle">
          Harbour
        </text>
        <text className="lat__place" x={180} y={314} textAnchor="middle">
          Open sea
        </text>
        {YS.map((y) => (
          <g key={y}>
            <Can x={124} y={y} />
            <Cone x={236} y={y} />
          </g>
        ))}
        <g className="lat__buoyage">
          <line x1={300} y1={300} x2={300} y2={262} />
          <path d="M294,268 L300,256 L306,268 Z" />
        </g>
        <text className="lat__note" x={292} y={302} textAnchor="end">
          direction of buoyage
        </text>
        <g className="lat__boat" style={{ transform: `translate(180px, 146px) rotate(${leaving ? 180 : 0}deg)` }}>
          <path d={HULL} transform="scale(0.8)" />
          <circle className="lat__light lat__light--port" cx={-9} cy={-27} r={3.6} />
          <circle className="lat__light lat__light--starboard" cx={9} cy={-27} r={3.6} />
        </g>
      </svg>
      <figcaption className="lat__panel">
        <div className="seg" role="group" aria-label="The yacht is">
          <button type="button" aria-pressed={!leaving} onClick={() => setLeaving(false)}>
            Coming in
          </button>
          <button type="button" aria-pressed={leaving} onClick={() => setLeaving(true)}>
            Going out
          </button>
        </div>
        <p aria-live="polite">
          {leaving
            ? 'Going out to sea, against the direction of buoyage, the red cans are on your starboard side and the green cones on your port side. The marks haven’t moved; your direction has.'
            : 'Coming in from sea, in the direction of buoyage: keep the red cans on your port side, by your red port light, and the green cones on your starboard side.'}
        </p>
        <dl className="lat__key">
          <div>
            <dt>
              <svg viewBox="-10 -12 20 24" aria-hidden="true">
                <Can x={0} y={0} />
              </svg>
              Red, can
            </dt>
            <dd>Port-hand mark</dd>
          </div>
          <div>
            <dt>
              <svg viewBox="-10 -12 20 24" aria-hidden="true">
                <Cone x={0} y={0} />
              </svg>
              Green, cone
            </dt>
            <dd>Starboard-hand mark</dd>
          </div>
        </dl>
      </figcaption>
    </figure>
  );
}
