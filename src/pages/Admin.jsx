import { useCallback, useEffect, useState } from 'react';
import api from '../api';
import { TYPE_LABELS, errMsg, fmtDate, todayISO, typeLabel } from '../utils/campus.js';

function Facilities() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', type: 'COMPUTER_LAB', capacity: '', location: '', equipment: '' });
  const load = useCallback(() => {
    api.getFacilities().then(setList).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(load, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createFacility({
        name: form.name.trim(),
        type: form.type,
        capacity: Number(form.capacity),
        location: form.location.trim(),
        equipment: form.equipment.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setForm({ name: '', type: 'COMPUTER_LAB', capacity: '', location: '', equipment: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  }
  async function toggle(f) {
    try {
      await api.updateFacility(f._id, { status: f.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <>
      {error && <p className="alert" role="alert">{error}</p>}
      <ul className="list">
        {list.map((f) => (
          <li key={f._id} className="booking">
            <div>
              <strong>{f.name}</strong>
              <div className="muted">{typeLabel(f.type)}, capacity {f.capacity}, {f.location}</div>
              {f.equipment?.length > 0 && <div className="muted small">{f.equipment.join(', ')}</div>}
            </div>
            <div className="booking-side">
              <span className={`badge ${f.status === 'ACTIVE' ? 'badge-approved' : 'badge-pending'}`}>
                {f.status === 'ACTIVE' ? 'Open for booking' : 'Under maintenance'}
              </span>
              <button className="btn btn-quiet" onClick={() => toggle(f)}>
                {f.status === 'ACTIVE' ? 'Pause booking' : 'Reopen'}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form className="panel" onSubmit={add}>
        <h3>Add a facility</h3>
        <div className="row-2">
          <div className="field">
            <label htmlFor="fname">Name</label>
            <input id="fname" required value={form.name} onChange={set('name')} />
          </div>
          <div className="field">
            <label htmlFor="ftype">Type</label>
            <select id="ftype" value={form.type} onChange={set('type')}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="fcap">Capacity</label>
            <input id="fcap" type="number" min="1" required value={form.capacity} onChange={set('capacity')} />
          </div>
          <div className="field">
            <label htmlFor="floc">Location</label>
            <input id="floc" required value={form.location} onChange={set('location')} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="feq">Equipment (separate with commas)</label>
          <input id="feq" value={form.equipment} onChange={set('equipment')} />
        </div>
        <button className="btn">Add facility</button>
      </form>
    </>
  );
}

function Blocked() {
  const [list, setList] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [form, setForm] = useState({ facility: '', date: todayISO(), reason: '' });
  const [error, setError] = useState('');
  const load = useCallback(() => {
    api.blockedDates().then(setList).catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(() => {
    load();
    api.getFacilities().then((f) => {
      setFacilities(f);
      setForm((cur) => ({ ...cur, facility: f[0]?._id || '' }));
    });
  }, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api.addBlocked({ ...form, reason: form.reason.trim() });
      setForm({ ...form, reason: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  }
  async function remove(id) {
    try {
      await api.removeBlocked(id);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <>
      {error && <p className="alert" role="alert">{error}</p>}
      {list.length === 0 && <p className="muted">No blocked dates. Facilities are open every day.</p>}
      <ul className="list">
        {list.map((b) => (
          <li key={b._id} className="booking">
            <div>
              <strong>{b.facility.name}</strong>
              <div className="muted">{fmtDate(b.date)}, {b.reason}</div>
            </div>
            <button className="btn btn-quiet" onClick={() => remove(b._id)}>Remove</button>
          </li>
        ))}
      </ul>

      <form className="panel" onSubmit={add}>
        <h3>Block a date</h3>
        <div className="row-2">
          <div className="field">
            <label htmlFor="bfac">Facility</label>
            <select id="bfac" value={form.facility} onChange={set('facility')}>
              {facilities.map((f) => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="bdate">Date</label>
            <input id="bdate" type="date" min={todayISO()} required value={form.date} onChange={set('date')} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="breason">Reason</label>
          <input id="breason" required placeholder="Exam, holiday, maintenance" value={form.reason} onChange={set('reason')} />
        </div>
        <button className="btn">Block date</button>
      </form>
    </>
  );
}

function Reports() {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.usageReport().then(setR).catch((e) => setError(errMsg(e)));
  }, []);
  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!r) return <p className="muted">Loading</p>;
  const max = Math.max(1, ...r.byFacility.map((x) => x.hours));
  return (
    <>
      <div className="stats">
        <div className="stat"><b>{r.total}</b>Requests</div>
        <div className="stat"><b>{r.byStatus.APPROVED}</b>Approved</div>
        <div className="stat"><b>{r.byStatus.PENDING}</b>Pending</div>
        <div className="stat"><b>{r.byStatus.REJECTED}</b>Rejected</div>
      </div>
      <h3>Approved hours by facility</h3>
      {r.byFacility.map((x) => (
        <div key={x.name} className="bar-row">
          <span>{x.name}</span>
          <div className="bar" aria-hidden="true"><span style={{ width: `${(x.hours / max) * 100}%` }} /></div>
          <span className="bar-value">{Number(x.hours.toFixed(1))} h</span>
        </div>
      ))}
    </>
  );
}

const TABS = [
  ['facilities', 'Facilities'],
  ['blocked', 'Blocked dates'],
  ['reports', 'Reports'],
];

export default function Admin() {
  const [tab, setTab] = useState('facilities');
  return (
    <div className="narrow">
      <h1>Manage campus</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" className="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'facilities' && <Facilities />}
      {tab === 'blocked' && <Blocked />}
      {tab === 'reports' && <Reports />}
    </div>
  );
}
