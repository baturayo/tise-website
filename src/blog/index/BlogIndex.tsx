import { useMemo, type ReactNode } from 'react';
import { BlogFooter, BlogHeader } from '../components/BlogChrome';
import { ChartDefs, PassageChart, fullChart } from '../components/PassageChart';
import { logbook } from '../data/logbook';
import { ports } from '../data/passage';
import { blogName, posts } from '../data/posts';
import { buildTrack, timeline } from '../lib/passage';
import { newestFirst } from '../lib/posts';
import { useReducedMotion } from '../../hooks/motion';

const ROOT = '../';

/** The Atlantic passage's chart, small, as its post's picture. */
function AtlanticThumb() {
  const still = useReducedMotion();
  const track = useMemo(() => buildTrack(logbook, ports), []);
  const times = useMemo(() => timeline(track), [track]);
  return <PassageChart className="bi__chart" track={track} times={times} view={fullChart} drawIn={false} still={still} label="" />;
}

/** Each post's picture on the front page, by slug. */
const THUMBS: Record<string, () => ReactNode> = {
  'gibraltar-to-las-palmas': () => <AtlanticThumb />,
  'sailing-101': () => <img className="bi__photo" src="sailing-101/hero-800.jpg" width={800} height={533} alt="" loading="lazy" decoding="async" />,
  // a chart drawn wide (3:2) and cropped to the card's 10:9, so drawn wider than the card
  'cyclades-2014': () => (
    <img
      className="bi__photo"
      src="cyclades-2014/hero-800.jpg"
      srcSet="cyclades-2014/hero-800.jpg 800w, cyclades-2014/hero-1600.jpg 1600w"
      sizes="(max-width: 760px) 170vw, 60rem"
      width={800}
      height={533}
      alt=""
      loading="lazy"
      decoding="async"
    />
  ),
  'gokova-2017': () => (
    <img
      className="bi__photo"
      src="gokova-2017/hero-800.jpg"
      srcSet="gokova-2017/hero-800.jpg 800w, gokova-2017/hero-1600.jpg 1600w"
      sizes="(max-width: 760px) 100vw, 40vw"
      width={800}
      height={533}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ objectPosition: '50% 50%' }}
    />
  ),
};

/** The blog's front page: its posts, newest first. */
export function BlogIndex() {
  return (
    <>
      <ChartDefs />
      <BlogHeader root={ROOT} here="index" />
      <main id="main" className="bi">
        <div className="bi__head">
          <h1 className="bi__title">{blogName}</h1>
          <p className="bi__sub">Sailing classes, passages, races and weekends afloat, written up by TISE members.</p>
        </div>
        <ol className="bi__posts">
          {newestFirst(posts).map((p) => (
            <li key={p.slug} className="bi__post">
              <a className="bi__link" href={`${p.slug}/`}>
                {THUMBS[p.slug]?.()}
                <span className="bi__text">
                  <span className="bi__date">
                    {p.when} · {p.author}
                  </span>
                  <span className="bi__post-title">{p.title}</span>
                  <span className="bi__summary">{p.summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </main>
      <BlogFooter root={ROOT} />
    </>
  );
}
