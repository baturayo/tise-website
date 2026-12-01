import { events2027 } from '../data/calendar';
import { club, crewMembers, founders } from '../data/club';
import { ProfileCard } from '../components/ProfileCard';
import { buildCrew } from '../lib/crew';
import { publicUrl } from '../lib/paths';
import './cabin.css';

function Portrait({ name, photo }: { name: string; photo?: string }) {
  return photo ? (
    <img className="crew__photo" src={publicUrl(photo)} alt="" loading="lazy" />
  ) : (
    <span className="crew__photo crew__initial" aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
}

export function Cabin() {
  const crew = buildCrew(events2027, crewMembers);
  return (
    <section className="cabin" id="about" aria-labelledby="cabin-title">
      <div className="cabin__window">
        <img
          className="cabin__photo"
          src={publicUrl('/photos/chart-table-1280.jpg')}
          srcSet={`${publicUrl('/photos/chart-table-1280.jpg')} 1280w, ${publicUrl('/photos/chart-table-1920.jpg')} 1920w`}
          sizes="100vw"
          alt="A navigator's chart table: a paper chart with dividers, a pencil, a hand-bearing compass, tide tables and a logbook"
          loading="lazy"
        />
        <div className="wrap">
          <header className="cabin__intro">
            <h2 id="cabin-title">Who we are</h2>
            <p>{club.intro}</p>
            <dl className="cabin__facts">
              <div>
                <dt>{club.shortName} stands for</dt>
                <dd>{club.fullName}</dd>
              </div>
              <div>
                <dt>Home port</dt>
                <dd>
                  {club.city}, {club.country}
                </dd>
              </div>
              <div>
                <dt>Sailing since</dt>
                <dd>{club.founded}</dd>
              </div>
              <div>
                <dt>Where we sail</dt>
                <dd>{club.waters.join(', ')}</dd>
              </div>
            </dl>
          </header>
        </div>
      </div>

      <div className="cabin__inner wrap">
        <div className="crew" id="crew">
          <h3>Club Management</h3>
          <ul className="crew__list">
            {crew.map(({ name, firstName, role, photo, bio }) => (
              <li className="crew__member" key={name}>
                <p className="crew__name">{name}</p>
                <p className="crew__role">{role}</p>
                <ProfileCard className="crew__card" name={name} callName={firstName} role={role} bio={bio} heading="Crew log">
                  <Portrait name={name} photo={photo} />
                </ProfileCard>
              </li>
            ))}
          </ul>
        </div>

        <aside className="founders" id="founders" aria-labelledby="founders-title">
          <div className="founders__head">
            <h3 id="founders-title">Founding members</h3>
            <p>The people who started TISE. Aydın and Ahmet, in loving memory.</p>
          </div>
          <ul className="founders__list">
            {founders.map((f) => (
              <li className="founder" key={f.name}>
                {f.photo && (
                  <ProfileCard
                    className="founder__card"
                    name={f.name}
                    callName={f.name.split(' ')[0]}
                    role={f.role}
                    years={f.years}
                    bio={f.bio}
                    heading={f.inMemory ? 'In memory' : 'Crew log'}
                    halfMast={f.inMemory}
                  >
                    <img className="founder__photo" src={publicUrl(f.photo)} alt="" loading="lazy" />
                  </ProfileCard>
                )}
                <p className="founder__name">{f.name}</p>
                {f.years && <p className="founder__years">{f.years}</p>}
                <p className="founder__role">{f.role}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
