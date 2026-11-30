import { purpose } from '../data/club';
import './bearing.css';

/** The club's vision, core values and mission: the course TISE steers by. */
export function Bearing() {
  return (
    <section className="bearing" id="vision" aria-labelledby="bearing-title">
      <div className="wrap">
        <h2 id="bearing-title" className="bearing__title">
          Club Vision &amp; Mission
        </h2>
        <div className="bearing__grid">
          <div className="bearing__vision">
            <h3>Vision</h3>
            <p className="bearing__statement">{purpose.vision[0]}</p>
            <p className="bearing__people">{purpose.vision[1]}</p>
            <h3 className="bearing__sub">Core values</h3>
            <ul className="bearing__values">
              {purpose.values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          <div className="bearing__mission">
            <h3>Mission</h3>
            <ul className="bearing__aims">
              {purpose.mission.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <h3 className="bearing__sub">Main activities</h3>
            <ul className="legend bearing__activities">
              {purpose.activities.map((a) => (
                <li key={a.label}>
                  <span className={`stop__buoy stop__buoy--${a.kind} legend__buoy`} aria-hidden="true" />
                  {a.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
