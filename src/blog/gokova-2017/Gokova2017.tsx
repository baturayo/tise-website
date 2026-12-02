import { useRef, type ReactNode } from 'react';
import { events2027 } from '../../data/calendar';
import { useReducedMotion } from '../../hooks/motion';
import { useCountWhenSeen } from '../../hooks/useCountWhenSeen';
import { BlogFooter, BlogHeader, PostNav } from '../components/BlogChrome';
import { blogName } from '../data/posts';
import { CrewBoard } from './components/CrewBoard';
import { GokovaDay } from './components/GokovaDay';
import { GulfChart, GulfDefs } from './components/GulfChart';
import { MilesTable } from './components/MilesTable';
import { Quiz } from './components/Quiz';
import { ReefGauge } from './components/ReefGauge';
import { RoutePlanner } from './components/RoutePlanner';
import { SternTo } from './components/SternTo';
import { crew, days, farewell, otherJobs, packing, questions, safety } from './content';
import { heroBox } from './gulf';

const ROOT = '../../';
const SLUG = 'gokova-2017';

const PARTS = [
  { id: 'plan', n: '01', title: 'The plan, a bay at a time' },
  { id: 'wind', n: '02', title: 'The Gökova afternoon' },
  { id: 'jobs', n: '03', title: 'Who does what' },
  { id: 'stern-to', n: '04', title: 'Stern-to, with a line ashore' },
  { id: 'aboard', n: '05', title: 'Living aboard' },
  { id: 'words', n: '06', title: 'Words you’ll hear' },
];

const miles = days.reduce((s, d) => s + d.miles, 0);
const flotilla = events2027.find((e) => e.country === 'TR' && e.kind === 'sailing');

const span = (start: string, end?: string) => {
  const a = new Date(`${start}T12:00:00Z`);
  const b = new Date(`${end ?? start}T12:00:00Z`);
  const month = b.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  return end ? `${a.getUTCDate()}–${b.getUTCDate()} ${month} ${b.getUTCFullYear()}` : `${b.getUTCDate()} ${month} ${b.getUTCFullYear()}`;
};

function Part({ id, n, title, children }: { id: string; n: string; title: string; children: ReactNode }) {
  return (
    <section className="gk-part" id={id} aria-labelledby={`${id}-title`}>
      <header className="wrap-text">
        <p className="gk-part__n">{n}</p>
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}

/** Round the Gulf of Gökova: Serdar Bilgiç's briefing for a TISE week from Bodrum in August 2017, made interactive. */
export function Gokova2017() {
  const still = useReducedMotion();
  // a read, not just a visit: counted when the reader gets to the last slide
  const endRef = useRef<HTMLElement>(null);
  useCountWhenSeen(endRef, `read-to-the-end/${SLUG}`, 'Read to the end: Round the Gulf of Gökova');

  return (
    <>
      <GulfDefs />
      <BlogHeader root={ROOT} here="post" />
      <main id="main" className={`post gk${still ? ' gk--still' : ''}`}>
        <section className="hero gk-hero" aria-labelledby="post-title">
          <GulfChart
            className="hero__chart"
            box={heroBox}
            drawIn
            rose
            clearLeft={520}
            still={still}
            label="Chart of the Gulf of Gökova with the week’s plan: from Bodrum across to Çatı, up the south side of the gulf to Değirmenbükü, and back along the north side to Bodrum."
          />
          <div className="cartouche">
            <p className="cartouche__kicker">{blogName} · Briefing</p>
            <h1 id="post-title" className="cartouche__title">
              Round the Gulf&nbsp;of&nbsp;Gökova
            </h1>
            <p className="cartouche__sub">
              A week of bays from Bodrum, as the crew were briefed before they sailed: the plan day by day, the afternoon wind, the jobs aboard
              and how to lie stern-to with a line ashore.
            </p>
            <p className="cartouche__by">Serdar Bilgiç · 12–19 August 2017</p>
            <dl className="cartouche__notes">
              <div>
                <dt>Boat</dt>
                <dd>Dufour 412</dd>
              </div>
              <div>
                <dt>From</dt>
                <dd>Bodrum</dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>{miles} miles</dd>
              </div>
              <div>
                <dt>Bays</dt>
                <dd>Six</dd>
              </div>
              <div>
                <dt>Crew</dt>
                <dd>Six</dd>
              </div>
              <div>
                <dt>Words</dt>
                <dd>{questions.length} to learn</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="intro wrap-text">
          <p className="intro__lede">
            In August 2017 a TISE crew took a Dufour 412 out of Milta Marina in Bodrum for a week among the bays of the Gulf of Gökova, the long
            inlet between the Bodrum and Datça peninsulas.
          </p>
          <dl className="aboard">
            <div>
              <dt>Boat</dt>
              <dd>A Dufour 412, built in 2016</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>Milta Marina, Bodrum, and back</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>12–19 August 2017</dd>
            </div>
            <div>
              <dt>Crew</dt>
              <dd>{`${crew.slice(0, -1).join(', ')} and ${crew[crew.length - 1]}`}</dd>
            </div>
          </dl>
          <p>
            Before they cast off, Serdar briefed the crew with fifty slides: the boat, the wind, the route bay by bay, who does what aboard, how to
            anchor with a line ashore, what to pack, and the words they would hear. This post is that briefing, made interactive. It is the plan,
            not a log: the briefing doesn’t say where the boat spent each night in the end.
          </p>
          <ol className="gk-toc">
            {PARTS.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <span className="gk-toc__n">{p.n}</span> {p.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="intro__chart-note">
            The charts here are drawn from a small-scale coastline: true to the shape of the gulf, but too coarse for its bays, so some are drawn just
            off its coast. Positions are the briefing’s where it gives them, and approximate where it doesn’t. The lines join each night’s bay to the
            next, in order; they aren’t the courses sailed. Not for navigation.
          </p>
        </section>

        <Part {...PARTS[0]}>
          <div className="wrap-text gk-prose">
            <p>The route follows the advice of the Turkish circumnavigator Sadun Boro, as the briefing quotes him:</p>
            <blockquote className="gk-quote">
              <p>
                On the first day, go to Çatı. Explore the south coast step by step, and on the way back finish your holiday at Çökertme or, if
                there’s no hard weather, with a long run to Orak Adası.
              </p>
            </blockquote>
            <p>
              A day starts after breakfast, stops somewhere for a swim, and reaches the night’s bay by late afternoon. The longest run is 35–40 miles,
              six or seven hours; the shortest, 5 miles, an hour or two. A knot is 1.852 km/h, and a cruising yacht with a top speed of 8–9 knots
              travels at about the speed of a bicycle.
            </p>
          </div>
          <RoutePlanner still={still} />
          <div className="wrap-text gk-prose">
            <p>
              Many of Gökova’s bays have no jetty, no restaurant and no shop, and hardly a road. Go easy on food, drinking water, power and washing
              water.
            </p>
            <h3 className="gk-h3">Miles between</h3>
            <p>The briefing’s table of distances, for planning a day of your own. Pick two places:</p>
          </div>
          <MilesTable />
        </Part>

        <Part {...PARTS[1]}>
          <div className="wrap-text gk-prose">
            <p>
              The meltem usually blows, but in the gulf the thermal winds rule. The afternoon wind starts around noon, builds to Force 4–5 and dies away in the
              evening. It generally blows from the west, north-west or south-west, though the shape of the bays and the differences in temperature
              can turn it. Gökova also has sudden, violent local gusts, which the locals call <i lang="tr">yayla tepmesi</i> or <i lang="tr">kıran</i>:
              watch out for them.
            </p>
            <p>
              In July it averages 30–35&nbsp;°C, and feels hotter on the boat. The air is drier than in the country around, and the nights are cool.
              Slide through a day:
            </p>
          </div>
          <GokovaDay />
          <div className="wrap-text gk-prose">
            <h3 className="gk-h3">How much sail?</h3>
            <p>
              Force 4–5 is 11 to 21 knots, which crosses the briefing’s first reef at 15. Reefing is hard work: when it’s blowing, it is always easier
              to reef at the jetty, and shake it out when you need to, than to fight for it in a strong wind. With an inexperienced crew, reef before the wind gets
              up; and if she still heels with the traveller let right out, it’s time.
            </p>
          </div>
          <ReefGauge />
          <div className="wrap-text gk-prose">
            <details className="gk-think">
              <summary>How to put in a reef</summary>
              <ol>
                <li>Turn the boat a little towards the wind, to take the wind out of the mainsail.</li>
                <li>Ease the kicker a little, and the mainsheet too if it is cleated on the centreline.</li>
                <li>Ease the main halyard and lower the sail until the reef cringle at the front can be hooked on at the boom.</li>
                <li>Secure the front cringle.</li>
                <li>Take in the reefing line, and secure the cringle at the back of the sail.</li>
                <li>Take up the halyard again, and trim the smaller sail.</li>
                <li>Take up the kicker.</li>
              </ol>
            </details>
            <p className="gk-aside">
              The briefing’s forecasts: Poseidon, from the Hellenic Centre for Marine Research; Windguru; the Turkish State Meteorological Service;
              and the University of Athens.
            </p>
          </div>
        </Part>

        <Part {...PARTS[2]}>
          <div className="wrap-text gk-prose">
            <p>
              The skipper runs the boat and answers for her, technically and legally: from planning the trip and getting the boat ready to sharing
              out the work, and above all bringing boat and crew safely to port. In the briefing’s words, the skipper’s decisions are carried out,
              not argued with. The rest of the work was shared out by name:
            </p>
          </div>
          <CrewBoard />
          <div className="wrap-text gk-prose">
            <p>And for whoever is nearest:</p>
            <dl className="gk-terms">
              {otherJobs.map((j) => (
                <div key={j.name}>
                  <dt>{j.name}</dt>
                  <dd>{j.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Part>

        <Part {...PARTS[3]}>
          <div className="wrap-text gk-prose">
            <p>
              Most of Gökova’s bays have no jetty: you drop the anchor and take a line from the stern to a rock or a tree ashore. It takes at least
              two crew, one on the anchor and one on the stern line, and a plan everyone knows, hand signals included. Motor round the bay once or
              twice before you anchor, and pick the safest spot you can: sheltered from the wind and the sea, deep enough, with something ashore to
              tie to. Ideally the bow points into the wind.
            </p>
            <p>
              Two rules of thumb set the numbers: the anchor should dig in four boat lengths beyond where the stern will lie, and the chain should be
              at least five times the depth, six or seven better. Set the boat and the bay, then go through it step by step:
            </p>
          </div>
          <SternTo still={still} />
          <div className="wrap-text gk-prose">
            <h3 className="gk-h3">Leaving</h3>
            <ol className="gk-steps">
              <li>Where the wind isn’t a factor, let go the stern line first, then take in the chain.</li>
              <li>
                To free the line ashore, pay out a little chain and ease the line at the stern cleat. The crew ashore unties it, but keeps hold of the
                end.
              </li>
              <li>
                Take in the chain with the windlass, the engine in neutral at 1,000–2,000 rpm. To take the load off the windlass, motor gently up
                towards the chain, and bring it aboard as close to straight up and down as you can.
              </li>
            </ol>
            <h3 className="gk-h3">On a lazy line, at a jetty</h3>
            <p>
              At restaurant jetties and in harbours you back in and pick up a lazy line at the bow instead. That takes three crew: two on the stern
              lines and one on the lazy line, with the boathook, and a fourth on a ball fender if there’s a hand to spare. Come in astern from at least four or
              five boat lengths off; there is usually someone on a restaurant jetty to take your lines.
            </p>
            <ul className="gk-cards">
              <li>
                <p className="gk-cards__title">Coming in</p>
                <p>The windward stern line first, then the lazy line, the leeward stern line last.</p>
              </li>
              <li>
                <p className="gk-cards__title">Leaving</p>
                <p>The leeward stern line first, then the lazy line, the windward stern line last.</p>
              </li>
              <li>
                <p className="gk-cards__title">A cross wind</p>
                <p>Makes coming in and tying up harder: plan for it. Nobody lets a line go until the helm says so.</p>
              </li>
            </ul>
          </div>
        </Part>

        <Part {...PARTS[4]}>
          <div className="wrap-text gk-prose">
            <p>What to pack, and the house rules of a small boat.</p>
            <div className="gk-pack">
              {packing.map((list) => (
                <div key={list.title}>
                  <h3 className="gk-pack__title">{list.title}</h3>
                  <ul>
                    {list.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <ul className="gk-cards gk-cards--wide">
            {safety.map((c) => (
              <li key={c.title}>
                <p className="gk-cards__title">{c.title}</p>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </Part>

        <Part {...PARTS[5]}>
          <div className="wrap-text gk-prose">
            <p>
              Turkish sailors have a word for everything aboard, and the briefing has a page of them, <i lang="tr">azıcık da denizcilik</i>: a little
              seamanship. Try these:
            </p>
            <Quiz />
          </div>
        </Part>

        <section ref={endRef} className="landfall wrap-text" aria-labelledby="farewell-title">
          <h2 id="farewell-title" className="section-title">
            Haydi vira demir
          </h2>
          <p>The briefing’s last slide:</p>
          <blockquote className="gk-quote gk-quote--farewell" lang="tr">
            {farewell.tr.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </blockquote>
          <p className="gk-farewell-en">{farewell.en}</p>
          <p>
            {flotilla && (
              <>
                The club’s next summer week in Türkiye is the {flotilla.title.replace(/:.*/, '')}, from {flotilla.place?.replace(' / ', ' and ')},{' '}
                {span(flotilla.start, flotilla.end)}.{' '}
              </>
            )}
            Beginners are welcome, with an experienced skipper aboard.
          </p>
          <a className="landfall__cta" href={`${ROOT}#join`}>
            Sail with TISE
          </a>
        </section>
        {/* no other post's author on this one */}
        <PostNav slug={SLUG} authors={false} />
      </main>
      <BlogFooter root={ROOT} credit="Charts drawn from Natural Earth coastlines, in the public domain, and diagrams drawn for this post. Simplified, and not for navigation." />
    </>
  );
}
