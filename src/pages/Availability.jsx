import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Timeline from '../components/Timeline.jsx';
import { mayBook } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import useDayAvailability from '../hooks/useDayAvailability.js';
import { addDays, fmtDate, fmtHours, freeMinutes, groupOf, todayISO, typeLabel } from '../utils/campus.js';

const FILTERS = [
  ['ALL', 'All'],
  ['LABS', 'Labs'],
  ['AUDITORIUM', 'Auditorium'],
  ['PLAYGROUND', 'Playground'],
];

export default function Availability() {
  const today = todayISO();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initial = params.get('group');
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState(FILTERS.some(([k]) => k === initial) ? initial : 'ALL');
  const { facilities, avail, loading, error } = useDayAvailability(date);
  const bookable = mayBook(user);
  const shown = facilities.filter((f) => filter === 'ALL' || groupOf(f.type) === filter);

  return (
    <>
      <h1>{date === today ? 'Availability today' : `Availability, ${fmtDate(date)}`}</h1>
      <p className="muted lead">
        {bookable
          ? 'See which rooms and grounds are free, then select Book to request a slot.'
          : 'See which rooms and grounds are free. Booking is open to faculty.'}
      </p>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter facilities">
          {FILTERS.map(([key, label]) => (
            <button key={key} className="chip" aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
        <div className="dates">
          <button className="btn btn-quiet" disabled={date <= today} onClick={() => setDate(addDays(date, -1))}>
            Previous day
          </button>
          <input
            type="date"
            aria-label="Choose a date"
            value={date}
            min={today}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <button className="btn btn-quiet" onClick={() => setDate(addDays(date, 1))}>
            Next day
          </button>
        </div>
      </div>

      <div className="legend">
        <span><i className="swatch swatch-free" />Free</span>
        <span><i className="swatch swatch-pending" />Waiting for approval</span>
        <span><i className="swatch swatch-booked" />Booked</span>
      </div>

      {error && <p className="alert" role="alert">{error}</p>}

      <ul className="board" aria-busy={loading}>
        {shown.map((f) => {
          const a = avail[f._id];
          const maintenance = f.status !== 'ACTIVE';
          return (
            <li key={f._id} className="board-row">
              <div>
                <span className="board-name">{f.name}</span>
                <div className="muted small">{typeLabel(f.type)}, capacity {f.capacity}</div>
              </div>
              {maintenance ? (
                <p className="muted">Under maintenance. Booking is paused.</p>
              ) : a ? (
                <Timeline booked={a.booked} blocked={a.blocked} />
              ) : (
                <div className="muted">Loading</div>
              )}
              <div className="board-side">
                {!maintenance && a && <span className="board-free">{a.blocked ? 'Closed' : `${fmtHours(freeMinutes(a.booked))} free`}</span>}
                {!maintenance && bookable && (
                  <Link className="btn btn-small" to={`/book/${f._id}?date=${date}`}>Book</Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!loading && !shown.length && <p className="muted">No facilities in this group yet.</p>}
    </>
  );
}
