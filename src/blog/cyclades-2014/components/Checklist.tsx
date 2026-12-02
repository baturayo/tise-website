import { useEffect, useState } from 'react';
import { checklist } from '../content';

const KEY = 'tise/cyclades-2014/checklist';
const id = (group: string, item: string) => `${group}: ${item}`;
const ALL = checklist.flatMap((g) => g.items.map((i) => id(g.group, i)));

/** What this browser has ticked, if it can remember; nothing if it can't. */
function load(): Set<string> {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((s) => ALL.includes(s)) : []);
  } catch {
    return new Set();
  }
}

/**
 * The briefing's checklist before a sailing trip, to tick off while packing. The ticks stay in this
 * browser only, so the list is still ticked when you come back to it.
 */
export function Checklist() {
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTicked(load());
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify([...ticked]));
    } catch {
      // private window or storage blocked: the list just won't be remembered
    }
  }, [ticked, ready]);

  const toggle = (key: string) =>
    setTicked((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="cy-check">
      <div className="cy-check__head">
        <p className="cy-check__count" aria-live="polite">
          {ticked.size === 0 ? `${ALL.length} things on the list` : `${ticked.size} of ${ALL.length} ticked`}
        </p>
        <div className="cy-check__bar" aria-hidden="true">
          <span style={{ width: `${(100 * ticked.size) / ALL.length}%` }} />
        </div>
        <button type="button" className="cy-text-btn" onClick={() => setTicked(new Set())} disabled={ticked.size === 0}>
          Clear the ticks
        </button>
      </div>
      <div className="cy-check__groups">
        {checklist.map((g) => {
          const done = g.items.filter((i) => ticked.has(id(g.group, i))).length;
          return (
            <fieldset key={g.group} className="cy-check__group">
              <legend>
                {g.group}{' '}
                <span className="cy-check__of">
                  {done} of {g.items.length}
                </span>
              </legend>
              <ul>
                {g.items.map((i) => {
                  const key = id(g.group, i);
                  return (
                    <li key={i}>
                      <label className="cy-check__item">
                        <input type="checkbox" checked={ticked.has(key)} onChange={() => toggle(key)} />
                        <span>{i}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
