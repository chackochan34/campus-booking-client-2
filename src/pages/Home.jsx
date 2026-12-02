import { Link } from 'react-router-dom';
import { Calendar, GROUP_ICONS, List, Pen } from '../components/Icons.jsx';
import Timeline, { TimeAxis } from '../components/Timeline.jsx';
import { NOTICES, mayBook } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import useDayAvailability from '../hooks/useDayAvailability.js';
import { addDays, fmtDate, fmtHours, freeMinutes, groupOf, todayISO } from '../utils/campus.js';

const GROUPS = [
  ['LABS', 'Laboratories', 'Computer, biology, physics and chemistry labs for practicals, exams and projects.'],
  ['AUDITORIUM', 'Auditorium', 'Seminars, guest lectures and college events, with sound, projection and air conditioning.'],
  ['PLAYGROUND', 'Playground', 'Sports practice, tournaments and open-air events.'],
];

const STEPS = [
  'Sign in with your faculty account.',
  'Choose a facility and a free slot on the timeline.',
  'The facility in-charge reviews your request.',
  'You see the decision, with remarks, under My bookings.',
];

function ArcadePattern() {
  return (
    <svg className="hero-pattern" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="arches" width="120" height="150" patternUnits="userSpaceOnUse">
          <path d="M20 150V65a40 40 0 0 1 80 0v85" fill="none" stroke="#fff" strokeWidth="2" />
          <path d="M36 150V68a24 24 0 0 1 48 0v82" fill="none" stroke="#fff" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#arches)" />
    </svg>
  );
}

export default function Home() {
  const { user } = useAuth();
  const today = todayISO();
  const { facilities, avail } = useDayAvailability(today);
  const booker = mayBook(user);

  return (
    <>
      <section className="hero">
        <ArcadePattern />
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1>Plan your lab, hall or ground in minutes.</h1>
            <p>
              Faculty can request laboratories, the auditorium and the playground online. Everyone can see what is free
              today.
            </p>
            <div className="hero-actions">
              {booker && <Link className="btn btn-gold" to="/book">Book a facility</Link>}
              <Link className="btn btn-outline" to="/availability">See availability</Link>
            </div>
          </div>

          <div className="panel-card">
            <h2>Today on campus</h2>
            <p className="muted small">{fmtDate(today)}, 8 am to 8 pm</p>
            <ul className="mini">
              {facilities.map((f) => {
                const a = avail[f._id];
                return (
                  <li key={f._id} className="mini-row">
                    <span className="mini-name">{f.name}</span>
                    {f.status !== 'ACTIVE' ? (
                      <span className="muted small">Under maintenance</span>
                    ) : a ? (
                      <Timeline booked={a.booked} blocked={a.blocked} axis={false} />
                    ) : (
                      <span />
                    )}
                    <span className="mini-free">{a && f.status === 'ACTIVE' ? (a.blocked ? 'Closed' : fmtHours(freeMinutes(a.booked))) : ''}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mini-row mini-axis">
              <span />
              <TimeAxis />
              <span />
            </div>
            <Link className="panel-link" to="/availability">Open full availability</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        <ul className="services">
          {booker && (
            <li>
              <Link to="/book"><Pen size={26} /><strong>Book a facility</strong><span>Faculty sign-in required</span></Link>
            </li>
          )}
          <li>
            <Link to="/availability"><Calendar size={26} /><strong>Check availability</strong><span>Open to everyone</span></Link>
          </li>
          <li>
            <Link to="/facilities"><List size={26} /><strong>Campus facilities</strong><span>Capacity and equipment</span></Link>
          </li>
          {user && booker && (
            <li>
              <Link to="/my"><Calendar size={26} /><strong>My bookings</strong><span>Track your requests</span></Link>
            </li>
          )}
        </ul>
      </div>

      <section className="section wrap">
        <h2 className="section-title">Campus facilities</h2>
        <div className="three">
          {GROUPS.map(([key, title, text]) => {
            const Icon = GROUP_ICONS[key];
            const count = facilities.filter((f) => groupOf(f.type) === key).length;
            return (
              <article key={key} className="fac">
                <span className="fac-icon"><Icon size={30} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <p className="muted small">{count} {count === 1 ? 'space' : 'spaces'} available to book</p>
                <Link to={`/availability?group=${key}`}>View availability</Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section wrap" id="how">
        <div className="two">
          <div>
            <h2 className="section-title">Booking in four steps</h2>
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="section-title">Notices</h2>
            <ul className="notices">
              {NOTICES.map((n) => {
                const [y, m, d] = addDays(today, n.offset).split('-').map(Number);
                const date = new Date(y, m - 1, d);
                return (
                  <li key={n.title}>
                    <time dateTime={addDays(today, n.offset)} className="notice-date">
                      <b>{date.getDate()}</b>
                      {date.toLocaleDateString('en-IN', { month: 'short' })}
                    </time>
                    <div>
                      <strong>{n.title}</strong>
                      <p className="muted">{n.note}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
