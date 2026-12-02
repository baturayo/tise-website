import { useState } from 'react';
import { crew, jobs, type CrewName } from '../content';

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const word = (n: number) => NUMBERS[n] ?? String(n);
const count = (n: number) => `${word(n)} job${n === 1 ? '' : 's'}`;
const sizes = [...new Set(jobs.map((j) => j.crew.length))].sort().map(word).join(' or ');

/** The jobs aboard in 2017 and who had them: pick a name to see theirs. */
export function CrewBoard() {
  const [who, setWho] = useState<CrewName | null>(null);
  const theirs = who ? jobs.filter((j) => j.crew.includes(who)) : [];

  return (
    <div className="gk-crew">
      <div className="gk-crew__names" role="group" aria-label="Show the jobs of">
        {crew.map((name) => (
          <button key={name} type="button" className="chip" aria-pressed={who === name} onClick={() => setWho(who === name ? null : name)}>
            {name}
          </button>
        ))}
      </div>
      <p className="gk-crew__sum" aria-live="polite">
        {who
          ? `${who}: ${count(theirs.length)}, ${theirs.map((j) => j.name.toLowerCase()).join(', ')}.`
          : `${word(crew.length).replace(/^./, (c) => c.toUpperCase())} crew, ${count(jobs.length)}, ${sizes} to a job. Pick a name.`}
      </p>
      <ul className="gk-crew__jobs">
        {jobs.map((j) => {
          const on = who !== null && j.crew.includes(who);
          return (
            <li key={j.key} className={`gk-crew__job${on ? ' is-on' : ''}${who !== null && !on ? ' is-off' : ''}`}>
              <p className="gk-crew__name">
                {j.name} <span lang="tr">{j.tr}</span>
              </p>
              <p className="gk-crew__text">{j.text}</p>
              <p className="gk-crew__who">
                {j.crew.map((c, i) => (
                  <span key={c} className={c === who ? 'is-them' : undefined}>
                    {c}
                    {i < j.crew.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
