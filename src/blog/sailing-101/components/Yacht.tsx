import { boomAngle, offTheWind, sideOf, type Tack } from '../sailing';

/** A yacht seen from above, bow up, about 95 units long: the shape the diagrams rotate. */
export const HULL = 'M0,-50 C14,-34 18,-10 17,12 C16,28 13,38 11,42 L-11,42 C-13,38 -16,28 -17,12 C-18,-10 -14,-34 0,-50 Z';
const MOTOR_HULL = 'M0,-44 C13,-30 15,-8 15,18 L15,40 L-15,40 L-15,18 C-15,-8 -13,-30 0,-44 Z';

const MAST = -12;
const BOOM = 46;
const JIB = 30;
const rad = (d: number) => (d * Math.PI) / 180;

/** A sail from `from`, `length` long at `angle`° off the centreline to the `sign` side, filled away from the wind. */
function sail(fromY: number, length: number, angle: number, sign: 1 | -1, depth: number) {
  const a = rad(angle);
  const end = { x: sign * length * Math.sin(a), y: fromY + length * Math.cos(a) };
  const mid = { x: end.x / 2, y: (fromY + end.y) / 2 };
  const c = { x: mid.x + sign * depth * Math.cos(a), y: mid.y - depth * Math.sin(a) };
  return { d: `M0,${fromY} Q${c.x.toFixed(1)},${c.y.toFixed(1)} ${end.x.toFixed(1)},${end.y.toFixed(1)}`, end };
}

/**
 * The yacht at a heading relative to the wind (wind from the top), with her sails eased to suit and
 * set on the side away from the wind. Head to wind they flap on the centreline.
 */
export function Yacht({ heading, tack, x = 0, y = 0, scale = 1, sails = true, className = '' }: { heading: number; tack?: Tack; x?: number; y?: number; scale?: number; sails?: boolean; className?: string }) {
  const off = offTheWind(heading);
  const side = sideOf(heading) ?? tack ?? 'port';
  // the wind over the port side puts the sails out to starboard (to the right, bow up), and the other way round
  const sign = side === 'port' ? 1 : -1;
  const boom = boomAngle(off);
  const luffing = boom === 0;
  const main = sail(MAST, BOOM, boom, sign, luffing ? 0 : 7);
  const jib = sail(-48, JIB, Math.max(boom * 0.9, luffing ? 0 : 10), sign, luffing ? 0 : 5);
  return (
    <g className={`yacht ${className}`} transform={`translate(${x} ${y}) rotate(${heading}) scale(${scale})`}>
      <path className="yacht__hull" d={HULL} />
      <path className="yacht__cockpit" d="M-8,16 L8,16 L7,36 L-7,36 Z" />
      {sails && (
        <>
          {luffing ? (
            <g className="yacht__flap">
              <path className="yacht__sail" d={`M0,${MAST} q5,8 0,15 q-5,8 0,15 q5,8 0,16`} />
              <path className="yacht__sail yacht__sail--jib" d="M0,-48 q4,6 0,12 q-4,6 0,12 q4,4 0,6" />
            </g>
          ) : (
            <>
              <path className="yacht__sail yacht__sail--jib" d={jib.d} />
              <path className="yacht__sail" d={main.d} />
              <line className="yacht__boom" x1={0} y1={MAST} x2={main.end.x} y2={main.end.y} />
            </>
          )}
        </>
      )}
      <circle className="yacht__mast" cx={0} cy={MAST} r={2.6} />
    </g>
  );
}

/** A motor boat seen from above, bow up. */
export function MotorBoat({ heading, x = 0, y = 0, scale = 1 }: { heading: number; x?: number; y?: number; scale?: number }) {
  return (
    <g className="motorboat" transform={`translate(${x} ${y}) rotate(${heading}) scale(${scale})`}>
      <path className="motorboat__hull" d={MOTOR_HULL} />
      <rect className="motorboat__cabin" x={-9} y={-12} width={18} height={22} rx={3} />
    </g>
  );
}

/** The wind arrow, pointing the way the wind blows. */
export function WindArrow({ x, y, length = 34, label = 'Wind', angle = 180 }: { x: number; y: number; length?: number; label?: string; angle?: number }) {
  return (
    <g className="wind" transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${angle - 180})`}>
        <line x1={0} y1={0} x2={0} y2={length - 8} />
        <path d={`M-6,${length - 10} L0,${length} L6,${length - 10} Z`} />
      </g>
      {label && (
        <text className="wind__label" x={0} y={-6} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}
