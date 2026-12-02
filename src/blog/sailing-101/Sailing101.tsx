import { blogName } from '../data/posts';
import { useRef, type ReactNode } from 'react';
import { events2027 } from '../../data/calendar';
import { useCountWhenSeen } from '../../hooks/useCountWhenSeen';
import { BlogFooter, BlogHeader, PostNav } from '../components/BlogChrome';
import { BoatParts } from './components/BoatParts';
import { CardinalMarks } from './components/CardinalMarks';
import { LateralMarks } from './components/LateralMarks';
import { PassagePlanner } from './components/PassagePlanner';
import { PointsOfSail } from './components/PointsOfSail';
import { PortStarboard } from './components/PortStarboard';
import { Quiz } from './components/Quiz';
import { RightOfWay } from './components/RightOfWay';
import { SailTrim } from './components/SailTrim';
import { cards, nextParts, questions, shortcutChecks, videos } from './content';

const ROOT = '../../';
const SLUG = 'sailing-101';

const PARTS = [
  { id: 'boat', n: '01', title: 'Know the boat', sub: 'Names, equipment and safe crew habits' },
  { id: 'wind', n: '02', title: 'Understand the wind', sub: 'Lift, points of sail and changing direction' },
  { id: 'water', n: '03', title: 'Read the water', sub: 'Charts, distances and buoyage' },
  { id: 'rules', n: '04', title: 'Rules of the road', sub: 'Collision avoidance, and who gives way' },
  { id: 'crew', n: '05', title: 'Practical crew', sub: 'Readiness, harbour work and emergencies' },
];

const dateLong = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const span = (start: string, end?: string) => {
  if (!end) return dateLong(start);
  const a = new Date(`${start}T12:00:00Z`);
  const b = new Date(`${end}T12:00:00Z`);
  const month = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  return `${a.getUTCDate()}–${b.getUTCDate()} ${month(b)} ${b.getUTCFullYear()}`;
};

const classroom = events2027.find((e) => e.title.startsWith('Classroom'));
const harbourDays = events2027.find((e) => e.title.startsWith('Harbour Manoeuvres'));

function Cards({ list }: { list: { title: string; text: string }[] }) {
  return (
    <ul className="cards">
      {list.map((c) => (
        <li key={c.title} className="cards__item">
          <p className="cards__title">{c.title}</p>
          <p className="cards__text">{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

function Part({ n, id, title, sub, children }: { n: string; id: string; title: string; sub: string; children: ReactNode }) {
  return (
    <section className="part" id={id} aria-labelledby={`${id}-title`}>
      <header className="part__head wrap-text">
        <p className="part__n">{n}</p>
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        <p className="part__sub">{sub}</p>
      </header>
      {children}
    </section>
  );
}

function Topic({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <div className="topic wrap-text">
      <h3 className="topic__title">{title}</h3>
      {lede && <p className="topic__lede">{lede}</p>}
      {children}
    </div>
  );
}

/** Sailing 101: Serdar Bilgiç’s classroom for beginners, as a blog post you can steer, trim and quiz yourself with. */
export function Sailing101() {
  // a read, not just a visit: counted when the reader gets to the next steps
  const endRef = useRef<HTMLElement>(null);
  useCountWhenSeen(endRef, `read-to-the-end/${SLUG}`, 'Read to the end: Sailing 101');
  const [boat, wind, water, rules, crew] = PARTS;

  return (
    <>
      <BlogHeader root={ROOT} here="post" />
      <main id="main" className="post s101">
        <section className="hero s101-hero" aria-labelledby="post-title">
          <img
            className="s101-hero__photo"
            src="hero-1600.jpg"
            srcSet="hero-800.jpg 800w, hero-1600.jpg 1600w"
            sizes="100vw"
            width={1600}
            height={1066}
            alt="A cruising yacht under full sail on a deep blue sea, her crew in the cockpit and a hilly coast behind."
          />
          <div className="cartouche">
            <p className="cartouche__kicker">{blogName} · Classroom</p>
            <h1 id="post-title" className="cartouche__title">
              Sailing&nbsp;101
            </h1>
            <p className="cartouche__sub">The fundamentals of sailing, from the club’s classroom for beginners. Read it, then steer, trim and give way.</p>
            <p className="cartouche__by">Serdar Bilgiç · TISE classroom, November 2017</p>
            <dl className="cartouche__notes">
              <div>
                <dt>Level</dt>
                <dd>Beginner</dd>
              </div>
              <div>
                <dt>Parts</dt>
                <dd>Five</dd>
              </div>
              <div>
                <dt>Class</dt>
                <dd>Two hours</dd>
              </div>
              <div>
                <dt>Quiz</dt>
                <dd>{questions.length} questions</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="intro wrap-text">
          <p className="intro__lede">
            From passenger to confident crew. This is Sailing 101, the TISE classroom for beginners: the names you’ll hear on board,
            how a boat sails, how to read the water, and the rules of the road.
          </p>
          <p>
            In the classroom it takes two hours, with a break. Here, the diagrams move: tap the parts of the boat, trim a sail, steer a
            yacht round the wind, measure a passage, and decide who gives way.
          </p>
          <ol className="s101-toc">
            {PARTS.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <span className="s101-toc__n">{p.n}</span>
                  <span className="s101-toc__title">{p.title}</span>
                  <span className="s101-toc__sub">{p.sub}</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#check">
                <span className="s101-toc__n">?</span>
                <span className="s101-toc__title">Knowledge check</span>
                <span className="s101-toc__sub">{questions.length} questions to finish</span>
              </a>
            </li>
          </ol>
          <p className="intro__chart-note">
            A club classroom, not a licence course. The diagrams are simplified and not for navigation: for the rules, read the current
            COLREGs and your local regulations, and sail with an experienced skipper.
          </p>
        </section>

        <Part {...boat}>
          <Topic title="Meet the sailing yacht" lede="Start with the vocabulary you will hear on board. Pick a part, on the drawing or by name." />
          <BoatParts />
          <Topic title="Port and starboard" lede="These names stay the same wherever you stand.">
            <p>
              Port is the left side of the boat when you face the bow, with a red light at night; starboard is the right, with a green
              one. Windward is the side the wind comes from, and leeward the side away from it. Turn round, and move the wind:
            </p>
          </Topic>
          <PortStarboard />
          <Topic title="Lines, sheets and halyards" lede="Know what a line does before you pull it.">
            <dl className="terms">
              <div>
                <dt>Halyard</dt>
                <dd>Raises or lowers a sail.</dd>
              </div>
              <div>
                <dt>Sheet</dt>
                <dd>Adjusts a sail’s angle.</dd>
              </div>
              <div>
                <dt>Mooring line</dt>
                <dd>Secures the boat to her berth.</dd>
              </div>
              <div>
                <dt>Clutch, cleat</dt>
                <dd>Hold a line under load.</dd>
              </div>
            </dl>
          </Topic>
          <Topic title="Winches: power with care" lede="A loaded line can injure fingers very quickly.">
            <Cards list={cards.winches} />
          </Topic>
          <Topic title="Before leaving the marina" lede="A good crew starts with a safety briefing.">
            <Cards list={cards.briefing} />
          </Topic>
        </Part>

        <Part {...wind}>
          <Topic title="How can a boat sail into the wind?">
            <details className="think">
              <summary>Think about it first, then open</summary>
              <p>
                She can’t, not straight into it. But a sail works like a wing, and most yachts can sail at about 45° to the wind. To get
                somewhere upwind, a yacht zigzags towards it, tacking from one side to the other.
              </p>
            </details>
          </Topic>
          <Topic title="A sail behaves like a wing" lede="Shape and angle to the airflow create aerodynamic force.">
            <p>
              The air flowing round a curved sail is deflected, and the difference in pressure between its two sides pulls the sail to
              leeward. Part of that force drives the yacht forward; the rest pushes her sideways, and the keel’s grip on the water limits
              the drift. The sail only pulls when it meets the wind at the right angle, and the telltales, short ribbons on each side of
              the sail near its front, show you when it does. Ease the sheet and pull it in:
            </p>
          </Topic>
          <SailTrim />
          <Topic title="Points of sail" lede="The angle between the boat’s heading and the wind sets her point of sail.">
            <p>
              As you bear away from the wind, ease the sheets: close hauled the sails are in tight, on a beam reach they’re out about
              halfway, and on a run they’re right out. The angles vary with the yacht and the conditions. The tack is named for the side
              the wind comes over: on port tack it’s over the port side, and the mainsail is normally out to starboard.
            </p>
          </Topic>
          <PointsOfSail />
          <Topic title="Tacking and gybing" lede="Two ways to change the side the wind comes from.">
            <dl className="terms">
              <div>
                <dt>Tack</dt>
                <dd>The bow passes through the wind.</dd>
              </div>
              <div>
                <dt>Gybe</dt>
                <dd>The stern passes through the wind, and the boom can cross the boat fast.</dd>
              </div>
              <div>
                <dt>Crew</dt>
                <dd>Listen, confirm you’re ready, stay clear of the boom, and handle the sheets as directed.</dd>
              </div>
            </dl>
            <p className="topic__aside">Try both with the buttons under the dial. On the water, practise them with a skipper.</p>
          </Topic>
        </Part>

        <Part {...water}>
          <Topic title="A nautical chart is more than a map" lede="Depths, contours, landmarks, lights, marks, the seabed and magnetic variation.">
            <p>Use current official charts and notices to navigate, never an old chart or a screenshot.</p>
          </Topic>
          <Topic title="Latitude, longitude and distance" lede="Use the latitude scale beside the area you’re measuring.">
            <dl className="terms">
              <div>
                <dt>Latitude</dt>
                <dd>How far north or south of the equator.</dd>
              </div>
              <div>
                <dt>Longitude</dt>
                <dd>How far east or west of Greenwich.</dd>
              </div>
              <div>
                <dt>Nautical mile</dt>
                <dd>1,852 metres: about one minute of latitude.</dd>
              </div>
              <div>
                <dt>Knot</dt>
                <dd>One nautical mile an hour.</dd>
              </div>
            </dl>
            <p className="topic__aside">Measure distances on the latitude scale, up the sides of the chart; never on the longitude scale along the top.</p>
          </Topic>
          <Topic title="Measure a passage" lede="Distance ÷ speed = time.">
            <p>
              Measure the route with dividers, and transfer them to the latitude scale nearby: each minute is a nautical mile. Then divide
              by the speed you expect to make.
            </p>
          </Topic>
          <PassagePlanner />
          <Topic title="Our sailing waters: Zeeland" lede="Find the channels, the shallows and the harbour approaches.">
            <p>
              TISE’s weekends in Zeeland sail from Bruinisse, among channels, sandbanks and locks. Before you go, find them on an up-to-date
              chart.
            </p>
            <details className="think">
              <summary>Would you take a shortcut over the shallows?</summary>
              <p>Not on the chart alone. Before choosing a route like that, you need:</p>
              <ul>
                {shortcutChecks.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
          </Topic>
          <Topic title="Lateral marks: IALA Region A" lede="They mark the sides of a channel, in the conventional direction of buoyage.">
            <p>
              Region A covers European waters, Türkiye included. Coming in from sea, keep red cans to port and green cones to starboard. Don’t
              assume the direction of buoyage from your heading: check the chart.
            </p>
          </Topic>
          <LateralMarks />
          <Topic title="Cardinal marks" lede="The name tells you the side on which to pass the danger.">
            <p>
              Black and yellow, with two black cones on top that point to where the black is, and a white light that flashes like a clock
              face: three at east (3 o’clock), six and a long flash at south (6), nine at west (9), and continuously at north. Pick a mark:
            </p>
          </Topic>
          <CardinalMarks />
        </Part>

        <Part {...rules}>
          <Topic title="Collision avoidance comes first" lede="The COLREGs: the international rules for preventing collisions at sea.">
            <Cards list={cards.colregs} />
          </Topic>
          <Topic title="Who gives way?">
            <p>
              Five situations, with the wind from the top of each picture. Decide, then check. Never assume a sailing yacht always has
              priority, and local and inland rules may differ.
            </p>
          </Topic>
          <RightOfWay />
        </Part>

        <Part {...crew}>
          <Topic title="Weather and passage readiness" lede="A preview of the next TISE classroom.">
            <Cards list={cards.readiness} />
          </Topic>
          <Topic title="Anchoring and harbour manoeuvres" lede="Skills to practise on the water with an experienced skipper.">
            <Cards list={cards.harbour} />
            {harbourDays && (
              <p className="topic__aside">
                The club practises them at {harbourDays.title.replace(/^Harbour Manoeuvres in /, '')}, {span(harbourDays.start, harbourDays.end)}.
              </p>
            )}
          </Topic>
          <Topic title="If someone falls overboard" lede="Every crew member should know their immediate role.">
            <Cards list={cards.overboard} />
            <p className="topic__aside">Each boat has her own drill: ask the skipper for it, and practise it under supervision.</p>
          </Topic>
        </Part>

        <section className="part check" id="check" aria-labelledby="check-title">
          <header className="part__head wrap-text">
            <p className="part__n">?</p>
            <h2 id="check-title" className="section-title">
              Knowledge check
            </h2>
            <p className="part__sub">Can you answer these {questions.length} questions?</p>
          </header>
          <div className="wrap-text">
            <Quiz />
          </div>
        </section>

        <section ref={endRef} className="landfall wrap-text" aria-labelledby="next-title">
          <h2 id="next-title" className="section-title">
            Your next adventure starts here
          </h2>
          <p>Learning continues on the water. The classroom goes on in three more parts:</p>
          <ol className="s101-next">
            {nextParts.map((p) => (
              <li key={p.part}>
                <span>{p.part}</span> {p.topic}
              </li>
            ))}
          </ol>
          <p>
            {classroom && <>The next classroom is on {dateLong(classroom.start)}. </>}
            Then come and sail: beginners are welcome on the club’s sailing weekends, with an experienced skipper aboard.
          </p>
          <a className="landfall__cta" href={`${ROOT}#join`}>
            Sail with TISE
          </a>
          <a className="s101-plan" href={`${ROOT}#voyage`}>
            See the 2027 plan
          </a>

          <h3 className="topic__title s101-videos__title">Keep learning</h3>
          <p>Videos from the original classroom:</p>
          <ul className="s101-videos">
            {videos.map((v) => (
              <li key={v.url}>
                <span className="s101-videos__topic">{v.topic}</span>
                <a href={v.url} target="_blank" rel="noopener noreferrer">
                  {v.title}
                </a>
                <span className="s101-videos__channel">{v.channel}, on YouTube</span>
              </li>
            ))}
          </ul>
          <p className="topic__aside">The last of these is about the racing rules, which differ from the COLREGs.</p>
        </section>
        {/* no other post's author on this one */}
        <PostNav slug={SLUG} authors={false} />
      </main>
      <BlogFooter root={ROOT} credit="Diagrams drawn for this post, simplified and not for navigation." />
    </>
  );
}
