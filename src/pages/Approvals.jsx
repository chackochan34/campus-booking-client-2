import { useEffect, useState } from 'react';
import api from '../api';
import { ROLE_LABELS, errMsg, fmtDate, fmtTime } from '../utils/campus.js';

function Request({ b, onDone }) {
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function decide(status) {
    if (status === 'REJECTED' && remarks.trim().length < 3) {
      setError('Add a short reason so the requester knows why.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await api.decide(b._id, status, remarks.trim());
      onDone(b._id);
    } catch (e) {
      setError(errMsg(e));
      setBusy(false);
    }
  }

  const d = b.details || {};
  return (
    <li className="booking booking-stack">
      <div>
        <strong>{b.facility.name}</strong>
        <div className="muted">
          {fmtDate(b.date)}, {fmtTime(b.startTime)} to {fmtTime(b.endTime)}
        </div>
        <p className="booking-purpose">{b.purpose}</p>
        <p className="muted small">
          Requested by {b.user.name} ({ROLE_LABELS[b.user.role]}, {b.user.department})
          {d.headcount ? `. ${d.headcount} people` : ''}
          {d.equipment?.length ? `. Needs ${d.equipment.join(', ').toLowerCase()}` : ''}
        </p>
      </div>
      <div className="decide">
        <input
          aria-label={`Remarks for ${b.facility.name}`}
          placeholder="Remarks (required to reject)"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />
        <button className="btn" disabled={busy} onClick={() => decide('APPROVED')}>Approve</button>
        <button className="btn btn-danger" disabled={busy} onClick={() => decide('REJECTED')}>Reject</button>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
    </li>
  );
}

export default function Approvals() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.pendingBookings().then(setList).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <div className="narrow">
      <h1>Approvals</h1>
      <p className="muted lead">Requests waiting for a decision, earliest first.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      {list === null && !error && <p className="muted">Loading</p>}
      {list && list.length === 0 && <p className="muted">All caught up. New requests will appear here.</p>}
      <ul className="list">
        {list?.map((b) => (
          <Request key={b._id} b={b} onDone={(id) => setList(list.filter((x) => x._id !== id))} />
        ))}
      </ul>
    </div>
  );
}
