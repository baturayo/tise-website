import { useRef, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/motion';
import { useCountWhenSeen } from '../../hooks/useCountWhenSeen';
import { BlogFooter, BlogHeader, PostNav } from '../components/BlogChrome';
import { blogName } from '../data/posts';
import { boxAround } from './chartView';
import { AegeanChart, AegeanChartDefs, projectLatLon } from './components/AegeanChart';
import { Checklist } from './components/Checklist';
import { MeltemiScale } from './components/MeltemiScale';
import { Quiz } from './components/Quiz';
import { RoutePlanner } from './components/RoutePlanner';
import { boat, checklist, crew, harbours, questions, sampleRoutes } from './content';
import { days, legPath, miles, overview } from './route';

const ROOT = '../../';
const SLUG = 'cyclades-2014';

const planMiles = overview.legs.reduce((s, l) => s + l.planned, 0);
const things = checklist.reduce((s, g) => s + g.items.length, 0);

/** The whole route, plan and way home, with room round it. */
const HERO_FRAME = boxAround(
  days.flatMap((d) => d.legs.flatMap((l) => legPath(l).map((p) => projectLatLon(p.lat, p.lon)))),
  0.07,
);
/** Beside the cartouche on a wide screen, above where it overlaps the chart on a phone. */
const heroClear = (W: number) => (W > 640 ? { left: Math.min(540, W * 0.6), bottom: 0 } : { left: 0, bottom: 72 });

function Cards({ list }: { list: { title: string; text: ReactNode }[] }) {
  return (
    <ul className="cy-cards">
      {list.map((c) => (
        <li key={c.title} className="cy-cards__item">
          <p className="cy-cards__title">{c.title}</p>
          <p className="cy-cards__text">{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Sailing in the Cyclades: Serdar Bilgiç’s briefing for a week’s charter from Athens in April 2014, as a post you can step through. */
export function Cyclades() {
  const still = useReducedMotion();
  // a read, not just a visit: counted when the reader gets to the end
  const endRef = useRef<HTMLElement>(null);
  useCountWhenSeen(endRef, `read-to-the-end/${SLUG}`, 'Read to the end: Sailing in the Cyclades');

  return (
    <>
      <AegeanChartDefs />
      <BlogHeader root={ROOT} here="post" />
      <main id="main" className="post cy">
        <section className="hero" aria-labelledby="post-title">
          <AegeanChart
            id="hero-chart"
            className="hero__chart"
            frame={HERO_FRAME}
            clear={heroClear}
            drawIn
            still={still}
            label="Chart of the plan: from Alimos in Athens round Cape Sounion to Kea, then Syros, Mykonos and Paros, with the sample route’s way home by Kythnos dashed."
          />
          <div className="cartouche">
            <p className="cartouche__kicker">{blogName} · Passage plan</p>
            <h1 id="post-title" className="cartouche__title">
              Sailing in the&nbsp;Cyclades
            </h1>
            <p className="cartouche__sub">
              A week’s charter from Athens into the northern Cyclades, as the crew’s briefing planned it: the route, the wind, the harbours
              and what to pack.
            </p>
            <p className="cartouche__by">Serdar Bilgiç · 26 April – 3 May 2014</p>
            <dl className="cartouche__notes">
              <div>
                <dt>Boat</dt>
                <dd>Sun Odyssey 509</dd>
              </div>
              <div>
                <dt>Crew</dt>
                <dd>Four</dd>
              </div>
              <div>
                <dt>Base</dt>
                <dd>Alimos, Athens</dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>{miles(planMiles)} miles</dd>
              </div>
              <div>
                <dt>Days</dt>
                <dd>Four planned</dd>
              </div>
              <div>
                <dt>Wind</dt>
                <dd>Meltemi notes</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="intro wrap-text">
          <p className="intro__lede">
            At the end of April 2014, a crew of four chartered a 50-foot yacht at Alimos, in Athens, for a week in the Cyclades. Before they
            sailed, Serdar put together a briefing for the crew.
          </p>
          <p>
            Twenty-one pages: the islands and the charter base, the boat, the meltemi, three sample routes, notes on the harbours, the route
            he intended to sail, the Beaufort scale and a checklist of what to bring. This post is that briefing. Step through the plan on
            the chart, read the meltemi on the Beaufort scale, and tick off the list.
          </p>
          <dl className="aboard">
            <div>
              <dt>Boat</dt>
              <dd>A Sun Odyssey 509, 15.4 metres long</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>
                Athenian Yachting, pier 2, Alimos marina (Kalamaki)
                <span className="aboard__note">35 km from Athens airport.</span>
              </dd>
            </div>
            <div>
              <dt>Crew</dt>
              <dd>
                <ul className="aboard__crew cy-crew">
                  {crew.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <span className="aboard__note">
                  Aydın and Ahmet were two of TISE’s <a href={`${ROOT}#founders`}>founding members</a>.
                </span>
              </dd>
            </div>
            <div>
              <dt>Dates</dt>
              <dd>Saturday 26 April to Saturday 3 May 2014</dd>
            </div>
          </dl>
          <p className="intro__chart-note">
            On the charts, the blue water is shallower than 200 metres, and the line beyond it is the 1,000-metre contour. Pencil is the
            plan, magenta the day you’re looking at, and dashes the way home. Drawn for this post and simplified: not for navigation.
          </p>
        </section>

        <section className="cy-section" id="plan" aria-labelledby="plan-title">
          <div className="wrap-text">
            <h2 id="plan-title" className="section-title">
              The plan, day by day
            </h2>
            <p>
              The briefing opens with the islands themselves. Cyclades means the circular islands: they form a circle round the sacred
              island of Delos. In English it’s SYK-lah-dees; in Greek, kee-KLAH-dhess.
            </p>
            <p>
              The plan follows a charter company’s sample week, Route No1, to Kea, Finikas on Syros, Mykonos and Paroikia on Paros. Route
              No1 starts with check-in at five in the afternoon and sails from the second day; Serdar’s plan sails on the first, and maps
              each day with its distance. It covers four days. For the rest of the week, the briefing has a short note: two long days, one
              getting to the Cyclades and the other returning to the Saronic.
            </p>
            <p>
              Pick a day. The wind buttons show how its longest stretch would sail in the two winds the briefing describes: the summer
              meltemi, and the southerlies you can meet in spring.
            </p>
          </div>
          <RoutePlanner />

          <div className="wrap-text cy-after">
            <h3 className="cy-h3">Four ways to spend the week</h3>
            <p>
              The briefing sets the plan beside three sample weeks from Athens and back. Each one starts at Alimos; the miles are the
              briefing’s, day by day.
            </p>
          </div>
          <ul className="cy-routes">
            {sampleRoutes.map((r) => {
              const total = r.days.reduce((s, d) => s + d.miles, 0);
              const longest = Math.max(...r.days.map((d) => d.miles));
              return (
                <li key={r.name} className={`cy-routes__item${r.partial ? ' is-plan' : ''}`}>
                  <p className="cy-routes__name">{r.name}</p>
                  <p className="cy-routes__source">{r.source}</p>
                  <ol className="cy-routes__days">
                    {r.days.map((d, i) => (
                      <li key={i} className={d.miles === longest ? 'is-longest' : undefined}>
                        <span className="cy-routes__port">{d.port}</span>
                        <span className="cy-routes__miles">{miles(d.miles)}</span>
                        <span className="cy-routes__bar" style={{ width: `${(100 * d.miles) / 60}%` }} aria-hidden="true" />
                      </li>
                    ))}
                  </ol>
                  <p className="cy-routes__total">
                    {miles(total)} miles{r.partial ? ', and the way home still to sail' : ''}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="cy-section" id="boat" aria-labelledby="boat-title">
          <div className="wrap-text">
            <h2 id="boat-title" className="section-title">
              The boat
            </h2>
            <p>
              A Sun Odyssey 509: up to five cabins, certified (CE category A) for thirteen people, and for this week four aboard. Her keel
              draws 2.28 metres, worth knowing in a small harbour.
            </p>
            <dl className="cy-spec">
              {boat.map((b) => (
                <div key={b.label}>
                  <dt>{b.label}</dt>
                  <dd>{b.value}</dd>
                </div>
              ))}
            </dl>
            <p className="cy-aside">
              Shared between four for seven days, her 615 litres of water come to about 22 litres each a day, if the tanks were never filled
              up. Finikas has water; in 2014, the new marina on Mykonos had none yet.
            </p>
          </div>
        </section>

        <section className="cy-section" id="meltemi" aria-labelledby="meltemi-title">
          <div className="wrap-text">
            <h2 id="meltemi-title" className="section-title">
              The meltemi
            </h2>
            <p>
              Unlike the Saronic and Argolic Gulfs, the Cyclades have no mainland to shelter them, and in summer they belong to the meltemi,
              the strong, dry north wind of the Aegean, also called the etesian, the annual wind. It is strongest in the afternoon and often
              dies down at night, though it sometimes blows for days without a break.
            </p>
            <p>
              It usually averages force 4 to 5, and can reach 5 to 7, sometimes 8. It may blow for one to three days, or for two weeks, and
              there is no way of knowing for how long. It can come in clear weather, without warning. Pick a month, then a force:
            </p>
          </div>
          <MeltemiScale />
          <div className="wrap-text">
            <h3 className="cy-h3">Which way it blows</h3>
            <p>
              The meltemi bends as it comes down through the islands: from the north-east in the northern Cyclades (Kea, Syros, Tinos,
              Andros, Mykonos), from the north in the middle (Paros, Naxos, Kythnos, Serifos), and from the north-west in the south. In the
              south-western islands, Sifnos, Milos and Folegandros, it is less strong.
            </p>
            <Cards
              list={[
                {
                  title: 'Between and behind islands',
                  text: 'It funnels between the islands, and the downdraft in the lee of an island can make it stronger. Lively sailing, and maybe too lively for some of the crew.',
                },
                {
                  title: 'In spring and autumn',
                  text: 'You may meet winds from the south and south-west instead. The Aegean asks more of a crew than the rest of Greece: the briefing advises two weeks for the Cyclades if you can.',
                },
                {
                  title: 'With only a week',
                  text: 'Know the forecast before you go, and keep close to the base. Coming back to an Athens marina means beating into the meltemi; from a base at Poros it can be an easier reach home.',
                },
              ]}
            />
          </div>
        </section>

        <section className="cy-section" id="harbours" aria-labelledby="harbours-title">
          <div className="wrap-text">
            <h2 id="harbours-title" className="section-title">
              Where to stop
            </h2>
            <p>From the briefing’s island pages, as the harbours were in 2014. Check a current pilot before you go.</p>
          </div>
          <ul className="cy-harbours">
            {harbours.map((h) => (
              <li key={h.island} className="cy-harbours__item">
                <p className="cy-harbours__island">{h.island}</p>
                <h3 className="cy-harbours__place">{h.place}</h3>
                {h.notes.map((n) => (
                  <p key={n} className="cy-harbours__note">
                    {n}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <section className="cy-section" id="pack" aria-labelledby="pack-title">
          <div className="wrap-text">
            <h2 id="pack-title" className="section-title">
              What to pack
            </h2>
            <p>
              The briefing ends with a checklist for any sailing trip: {things} things, from passports to a radar reflector, and a reminder
              to check what the charter boat already carries. Tick it off as you pack; the ticks stay in this browser.
            </p>
          </div>
          <Checklist />
        </section>

        <section className="cy-section cy-check-section" id="check" aria-labelledby="check-title">
          <div className="wrap-text">
            <h2 id="check-title" className="section-title">
              Knowledge check
            </h2>
            <p>Before you charter in the Cyclades, can you answer these?</p>
            <Quiz questions={questions} />
          </div>
        </section>

        <section ref={endRef} className="landfall wrap-text" aria-labelledby="notes-title">
          <h2 id="notes-title" className="section-title">
            Notes
          </h2>
          <p>
            The briefing’s last two pages are headed Notes, and left blank for the week itself. This is the plan as the crew had it before
            they sailed.
          </p>
          <p>If it makes you want to plan a week of your own, come sailing with us first.</p>
          <a className="landfall__cta" href={`${ROOT}#join`}>
            Sail with TISE
          </a>
        </section>
        {/* no other post's author on this one */}
        <PostNav slug={SLUG} authors={false} />
      </main>
      <BlogFooter
        root={ROOT}
        credit="Charts drawn from Natural Earth coastlines and bathymetry, in the public domain, with Delos and Rinia added by hand. Not for navigation."
      />
    </>
  );
}
