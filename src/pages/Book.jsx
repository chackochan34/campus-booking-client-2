import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../api';
import Timeline from '../components/Timeline.jsx';
import { CLOSE, OPEN, STEP, errMsg, fmtDate, fmtTime, slotOptions, todayISO, typeLabel } from '../utils/campus.js';

const GEAR = ['Microphone', 'Projector', 'Air conditioning'];

export default function Book() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const today = todayISO();
  const startDate = params.get('date') && params.get('date') >= today ? params.get('date') : today;

  const [facility, setFacility] = useState(null);
  const [date, setDate] = useState(startDate);
  const [start, setStart] = useState(10 * 60);
  const [end, setEnd] = useState(11 * 60);
  const [purpose, setPurpose] = useState('');
  const [headcount, setHeadcount] = useState('');
  const [gear, setGear] = useState([]);
  const [avail, setAvail] = useState({ booked: [], blocked: null });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getFacilities().then((list) => setFacility(list.find((f) => f._id === id) || false)).catch((e) => setError(errMsg(e)));
  }, [id]);

  useEffect(() => {
    let live = true;
    api.getAvailability(id, date).then((a) => live && setAvail(a)).catch((e) => live && setError(errMsg(e)));
    return () => {
      live = false;
    };
  }, [id, date]);

  if (facility === null) return <p className="muted">Loading</p>;
  if (facility === false) {
    return (
      <>
        <h1>Facility not found</h1>
        <p><Link to="/book">All facilities</Link></p>
      </>
    );
  }

  const clash = avail.booked.find((b) => b.status === 'APPROVED' && start < b.endTime && end > b.startTime);
  const tooMany = headcount !== '' && Number(headcount) > facility.capacity;
  const maintenance = facility.status !== 'ACTIVE';
  const problem = maintenance
    ? 'This facility is under maintenance.'
    : avail.blocked
      ? `Closed on this date: ${avail.blocked.reason}.`
      : clash
        ? 'This time overlaps an approved booking. Pick a free slot on the timeline.'
        : tooMany
          ? `Capacity is ${facility.capacity}. Reduce the number of people.`
          : '';
  const ready = !problem && end > start && purpose.trim().length >= 3;

  const pick = (m) => {
    setStart(m);
    setEnd(Math.min(m + 60, CLOSE));
  };
  const changeStart = (m) => {
    setStart(m);
    if (end <= m) setEnd(Math.min(m + 60, CLOSE));
  };
  const toggleGear = (g) => setGear(gear.includes(g) ? gear.filter((x) => x !== g) : [...gear, g]);

  const headLabel =
    facility.type === 'PLAYGROUND' ? 'Number of players' : facility.type === 'AUDITORIUM' ? 'Expected audience' : 'Students in the batch';

  async function submit(e) {
    e.preventDefault();
    if (!ready) return;
    setError('');
    setBusy(true);
    try {
      await api.createBooking({
        facility: id,
        date,
        startTime: start,
        endTime: end,
        purpose: purpose.trim(),
        details: { headcount: headcount === '' ? null : Number(headcount), equipment: gear },
      });
      navigate('/my', { state: { notice: 'Request sent. You will see the decision here.' } });
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <div className="narrow">
      <p><Link to="/book">All facilities</Link></p>
      <h1>{facility.name}</h1>
      <p className="muted lead">
        {typeLabel(facility.type)}, capacity {facility.capacity}, {facility.location}
      </p>

      <div className="field">
        <label htmlFor="date">Date</label>
        <input id="date" type="date" min={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </div>

      <Timeline large booked={avail.booked} blocked={avail.blocked} selection={{ start, end }} onPick={maintenance ? null : pick} />
      <p className="muted small hint">Select a free spot on the timeline to set the start time, or use the time fields.</p>

      <form onSubmit={submit} className="panel">
        <div className="row-2">
          <div className="field">
            <label htmlFor="start">Start</label>
            <select id="start" value={start} onChange={(e) => changeStart(Number(e.target.value))}>
              {slotOptions(OPEN, CLOSE - STEP).map((m) => (
                <option key={m} value={m}>{fmtTime(m)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="end">End</label>
            <select id="end" value={end} onChange={(e) => setEnd(Number(e.target.value))}>
              {slotOptions(start + STEP, CLOSE).map((m) => (
                <option key={m} value={m}>{fmtTime(m)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="purpose">Purpose</label>
          <textarea
            id="purpose"
            rows={2}
            required
            placeholder="For example: semester 3 practical, club meeting, football practice"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="headcount">{headLabel} (optional)</label>
          <input id="headcount" type="number" min="1" value={headcount} onChange={(e) => setHeadcount(e.target.value)} />
        </div>

        {facility.type === 'AUDITORIUM' && (
          <fieldset className="field checks">
            <legend>Equipment needed</legend>
            {GEAR.map((g) => (
              <label key={g} className="check">
                <input type="checkbox" checked={gear.includes(g)} onChange={() => toggleGear(g)} />
                {g}
              </label>
            ))}
          </fieldset>
        )}

        <p className="summary">
          {fmtDate(date)}, {fmtTime(start)} to {fmtTime(end)}
        </p>
        {(problem || error) && <p className="alert" role="alert">{problem || error}</p>}
        <button className="btn" disabled={!ready || busy}>{busy ? 'Sending' : 'Request booking'}</button>
      </form>
    </div>
  );
}
