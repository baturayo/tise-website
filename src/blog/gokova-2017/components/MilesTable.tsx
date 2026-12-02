import { useId, useState } from 'react';
import { milePlaces, mileRows } from '../content';
import { milesBetween } from '../gokova';

/** The briefing's table of miles between the gulf's harbours and bays: pick two, or read the table. */
export function MilesTable() {
  const id = useId();
  const [a, setA] = useState(milePlaces.indexOf('Bodrum'));
  const [b, setB] = useState(milePlaces.indexOf('Knidos'));
  const miles = milesBetween(mileRows, a, b);
  const [hi, lo] = a > b ? [a, b] : [b, a];

  const pick = (label: string, value: number, set: (n: number) => void) => (
    <label className="gk-miles__pick">
      <span>{label}</span>
      <select value={value} onChange={(e) => set(Number(e.target.value))}>
        {milePlaces.map((p, i) => (
          <option key={p} value={i}>
            {p}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <figure className="gk-miles">
      <div className="gk-miles__picker">
        {pick('From', a, setA)}
        {pick('To', b, setB)}
        <p className="gk-miles__answer" aria-live="polite" id={`${id}-answer`}>
          {a === b ? 'Pick two different places.' : (
            <>
              <strong>{miles} miles</strong> from {milePlaces[a]} to {milePlaces[b]}
            </>
          )}
        </p>
      </div>
      <div className="gk-miles__scroll" role="region" aria-label="Table of miles between places" tabIndex={0}>
        <table className="gk-miles__table">
          <caption className="visually-hidden">Nautical miles between harbours and bays in and around the Gulf of Gökova, from the briefing</caption>
          <thead>
            <tr>
              <td />
              {milePlaces.slice(0, -1).map((p, j) => (
                <th key={p} scope="col" className={j === lo && a !== b ? 'is-on' : undefined}>
                  <span>{p}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {milePlaces.map((p, i) =>
              i === 0 ? null : (
                <tr key={p}>
                  <th scope="row" className={i === hi && a !== b ? 'is-on' : undefined}>
                    {p}
                  </th>
                  {milePlaces.slice(0, -1).map((q, j) => (
                    <td key={q} className={i === hi && j === lo && a !== b ? 'is-picked' : (i === hi && j < lo) || (j === lo && i > j && i < hi) ? 'is-path' : undefined}>
                      {j < i ? mileRows[i][j] : ''}
                    </td>
                  ))}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
      <figcaption className="gk-miles__note">Nautical miles, from the table in the briefing. Gökova here is the harbour at the head of the gulf.</figcaption>
    </figure>
  );
}
