import { useState } from 'react';
import type { Question } from '../content';

/** A few questions on the briefing: pick an answer to see whether it's right, and why. */
export function Quiz({ questions }: { questions: Question[] }) {
  const [chosen, setChosen] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = chosen.filter((c) => c !== null).length;
  const right = chosen.filter((c, i) => c === questions[i].answer).length;

  return (
    <div className="cy-quiz">
      <ol className="cy-quiz__list">
        {questions.map((q, i) => {
          const c = chosen[i];
          return (
            <li key={q.q} className="cy-quiz__item">
              <p className="cy-quiz__q" id={`cy-quiz-q-${i}`}>
                {q.q}
              </p>
              <div className="cy-quiz__options" role="group" aria-labelledby={`cy-quiz-q-${i}`}>
                {q.options.map((o, k) => {
                  const state = c === null ? '' : k === q.answer ? ' is-right' : k === c ? ' is-wrong' : ' is-dim';
                  return (
                    <button
                      key={o}
                      type="button"
                      className={`cy-chip cy-quiz__option${state}`}
                      aria-pressed={c === k}
                      onClick={() => setChosen((all) => all.map((v, j) => (j === i ? k : v)))}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              <p className="cy-quiz__why" aria-live="polite">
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
      <p className="cy-quiz__score" aria-live="polite">
        {answered === 0
          ? `${questions.length} questions, all answered in the briefing.`
          : `${right} right out of ${answered} answered${answered < questions.length ? `, ${questions.length - answered} to go` : ''}.`}{' '}
        {answered > 0 && (
          <button type="button" className="cy-text-btn" onClick={() => setChosen(questions.map(() => null))}>
            Start again
          </button>
        )}
      </p>
    </div>
  );
}
