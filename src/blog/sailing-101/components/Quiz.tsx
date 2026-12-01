import { useState } from 'react';
import { questions } from '../content';

/** The knowledge check: pick an answer to see whether it's right, and why. */
export function Quiz() {
  const [chosen, setChosen] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = chosen.filter((c) => c !== null).length;
  const right = chosen.filter((c, i) => c === questions[i].answer).length;

  return (
    <div className="quiz">
      <ol className="quiz__list">
        {questions.map((q, i) => {
          const c = chosen[i];
          return (
            <li key={q.q} className="quiz__item">
              <p className="quiz__q" id={`quiz-q-${i}`}>
                {q.q}
              </p>
              <div className="quiz__options" role="group" aria-labelledby={`quiz-q-${i}`}>
                {q.options.map((o, k) => {
                  const state = c === null ? '' : k === q.answer ? ' is-right' : k === c ? ' is-wrong' : ' is-dim';
                  return (
                    <button key={o} type="button" className={`quiz__option${state}`} aria-pressed={c === k} onClick={() => setChosen((all) => all.map((v, j) => (j === i ? k : v)))}>
                      {o}
                    </button>
                  );
                })}
              </div>
              <p className="quiz__why" aria-live="polite">
                {c !== null && (
                  <>
                    <strong>{c === q.answer ? 'Right.' : 'Not quite.'}</strong> {q.why}
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="quiz__score" aria-live="polite">
        {answered === 0
          ? `${questions.length} questions. Discuss them in pairs first, if you have someone to sail with.`
          : `${right} right out of ${answered} answered${answered < questions.length ? `, ${questions.length - answered} to go` : ''}.`}{' '}
        {answered > 0 && (
          <button type="button" className="btn-text" onClick={() => setChosen(questions.map(() => null))}>
            Start again
          </button>
        )}
      </p>
    </div>
  );
}
