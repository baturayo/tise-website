import { useState } from 'react';
import { HULL, WindArrow } from './Yacht';

const S = 1.5;

/**
 * A yacht from above with her sidelights, and you in the cockpit. Turn round, or move the wind:
 * port and starboard stay where they are, windward and leeward go with the wind.
 */
export function PortStarboard() {
  const [aft, setAft] = useState(false);
  const [wind, setWind] = useState<'port' | 'starboard'>('port');
  // your left and right, as you face the bow or the stern
  const yourLeft = aft ? 1 : -1;

  return (
    <figure className="ps">
      <svg className="ps__svg" viewBox="-150 -100 300 205" role="img" aria-labelledby="ps-title">
        <title id="ps-title">
          A yacht seen from above, bow up: port is on the left with the red light, starboard on the right with the green. You are facing the{' '}
          {aft ? 'stern' : 'bow'}, and the wind comes over the {wind} side.
        </title>
        <g transform={`scale(${S})`}>
          <path className="ps__hull" d={HULL} />
        </g>
        <circle className="ps__light ps__light--port" cx={-17} cy={-42} r={5} />
        <circle className="ps__light ps__light--starboard" cx={17} cy={-42} r={5} />
        <text className="ps__side ps__side--port" x={-40} y={-38} textAnchor="end">
          Port
        </text>
        <text className="ps__side ps__side--starboard" x={40} y={-38} textAnchor="start">
          Starboard
        </text>
        <text className="ps__wind-side" x={wind === 'port' ? -40 : 40} y={-16} textAnchor={wind === 'port' ? 'end' : 'start'}>
          windward
        </text>
        <text className="ps__wind-side" x={wind === 'port' ? 40 : -40} y={-16} textAnchor={wind === 'port' ? 'start' : 'end'}>
          leeward
        </text>
        <WindArrow x={wind === 'port' ? -132 : 132} y={40} angle={wind === 'port' ? 90 : 270} label="" length={40} />
        <text className="ps__wind-label" x={wind === 'port' ? -116 : 116} y={70} textAnchor="middle">
          Wind
        </text>
        <g className="ps__you" style={{ transform: `translate(0px, 30px) rotate(${aft ? 180 : 0}deg)` }}>
          <circle r={7} />
          <path d="M-4,-5 L0,-12 L4,-5 Z" />
        </g>
        <text className="ps__yours" x={yourLeft * 34} y={34} textAnchor={yourLeft < 0 ? 'end' : 'start'}>
          your left
        </text>
        <text className="ps__yours" x={-yourLeft * 34} y={34} textAnchor={yourLeft < 0 ? 'start' : 'end'}>
          your right
        </text>
        <text className="ps__end" x={0} y={-82} textAnchor="middle">
          bow
        </text>
        <text className="ps__end" x={0} y={92} textAnchor="middle">
          stern
        </text>
      </svg>
      <figcaption className="ps__side-panel">
        <div className="seg" role="group" aria-label="You face">
          <span className="seg__label">You face</span>
          <button type="button" aria-pressed={!aft} onClick={() => setAft(false)}>
            the bow
          </button>
          <button type="button" aria-pressed={aft} onClick={() => setAft(true)}>
            the stern
          </button>
        </div>
        <div className="seg" role="group" aria-label="Wind from">
          <span className="seg__label">Wind from</span>
          <button type="button" aria-pressed={wind === 'port'} onClick={() => setWind('port')}>
            port
          </button>
          <button type="button" aria-pressed={wind === 'starboard'} onClick={() => setWind('starboard')}>
            starboard
          </button>
        </div>
        <p className="ps__note" aria-live="polite">
          {aft
            ? 'Facing aft, port is on your right. It is still the boat’s port side: the names belong to the boat, not to you.'
            : 'Facing the bow, port is on your left and starboard on your right.'}{' '}
          The wind comes over the {wind} side, so that side is windward and the other is leeward.
        </p>
      </figcaption>
    </figure>
  );
}
