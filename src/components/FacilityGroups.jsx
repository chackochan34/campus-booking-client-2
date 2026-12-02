import { Link } from 'react-router-dom';
import { GROUP_ICONS } from './Icons.jsx';
import { mayBook } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { groupOf, typeLabel } from '../utils/campus.js';

const GROUPS = [
  ['LABS', 'Laboratories', 'Computer, biology, physics and chemistry labs for practicals, exams and projects.'],
  ['AUDITORIUM', 'Auditorium', 'Seminars, guest lectures and college events.'],
  ['PLAYGROUND', 'Playground', 'Sports practice, tournaments and open-air events.'],
];

export default function FacilityGroups({ facilities }) {
  const { user } = useAuth();
  const bookable = mayBook(user);

  return GROUPS.map(([key, title, blurb]) => {
    const items = facilities.filter((f) => groupOf(f.type) === key);
    if (!items.length) return null;
    const Icon = GROUP_ICONS[key];
    return (
      <section key={key} className="fgroup">
        <header className="fgroup-head">
          <span className="fgroup-icon"><Icon size={28} /></span>
          <div>
            <h2>{title}</h2>
            <p className="muted">{blurb}</p>
          </div>
        </header>
        <ul className="list">
          {items.map((f) => (
            <li key={f._id} className="frow">
              <div>
                <h3>{f.name}</h3>
                <p className="muted">{typeLabel(f.type)}, capacity {f.capacity}, {f.location}</p>
                {f.equipment?.length > 0 && (
                  <ul className="tags">
                    {f.equipment.map((e) => <li key={e}>{e}</li>)}
                  </ul>
                )}
              </div>
              <div className="frow-actions">
                {f.status !== 'ACTIVE' ? (
                  <span className="badge badge-pending">Under maintenance</span>
                ) : (
                  <>
                    {bookable && <Link className="btn" to={`/book/${f._id}`}>Book</Link>}
                    <Link className="btn btn-quiet" to={`/availability?group=${key}`}>View availability</Link>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
