import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import StatusBadge from '../components/StatusBadge.jsx';
import { errMsg, fmtDate, fmtTime, todayISO } from '../utils/campus.js';

export default function MyBookings() {
  const location = useLocation();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const today = todayISO();

  const load = useCallback(() => {
    api.myBookings().then(setList).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(load, [load]);

  async function cancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.cancelBooking(id);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  return (
    <div className="narrow">
      <h1>My bookings</h1>
      {location.state?.notice && <p className="notice" role="status">{location.state.notice}</p>}
      {error && <p className="alert" role="alert">{error}</p>}
      {list === null && !error && <p className="muted">Loading</p>}
      {list && list.length === 0 && (
        <p className="muted">
          You have no bookings yet. <Link to="/book">Choose a facility</Link> to request your first slot.
        </p>
      )}
      <ul className="list">
        {list?.map((b) => (
          <li key={b._id} className="booking">
            <div>
              <strong>{b.facility.name}</strong>
              <div className="muted">
                {fmtDate(b.date)}, {fmtTime(b.startTime)} to {fmtTime(b.endTime)}
              </div>
              <p className="booking-purpose">{b.purpose}</p>
              {b.remarks && <p className="remarks">Remarks: {b.remarks}</p>}
            </div>
            <div className="booking-side">
              <StatusBadge status={b.status} />
              {['PENDING', 'APPROVED'].includes(b.status) && b.date >= today && (
                <button className="btn btn-quiet" onClick={() => cancel(b._id)}>Cancel</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
