import { CLOSE, OPEN, STEP, fmtTime } from '../utils/campus.js';

const pct = (m) => ((m - OPEN) / (CLOSE - OPEN)) * 100;
const AXIS = [];
for (let m = OPEN; m <= CLOSE; m += 120) AXIS.push(m);
const hourLabel = (m) => {
  const h = m / 60;
  return `${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? 'pm' : 'am'}`;
};

export function TimeAxis() {
  return (
    <div className="axis" aria-hidden="true">
      {AXIS.map((m) => (
        <span key={m} style={{ left: `${pct(m)}%` }}>{hourLabel(m)}</span>
      ))}
    </div>
  );
}

/**
 * One day for one facility, from opening to closing time.
 * booked:    [{ startTime, endTime, status }]  (PENDING or APPROVED)
 * blocked:   { reason } when the facility is closed that day
 * selection: { start, end } preview of the slot being requested
 * onPick:    (minute) => void  makes free half-hour cells selectable
 */
export default function Timeline({ booked = [], blocked = null, selection = null, onPick = null, large = false, axis = true }) {
  const cells = [];
  if (onPick) for (let m = OPEN; m < CLOSE; m += STEP) cells.push(m);
  const taken = (m) =>
    Boolean(blocked) || booked.some((b) => b.status === 'APPROVED' && m < b.endTime && m + STEP > b.startTime);

  return (
    <div className={`timeline${large ? ' timeline-large' : ''}`}>
      <div className="track" role="group" aria-label="Availability from 8 am to 8 pm">
        {blocked ? (
          <div className="block block-closed">
            <span>Closed: {blocked.reason}</span>
          </div>
        ) : (
          booked.map((b, i) => (
            <div
              key={i}
              className={`block block-${b.status.toLowerCase()}`}
              style={{ left: `${pct(b.startTime)}%`, width: `${pct(b.endTime) - pct(b.startTime)}%` }}
              title={`${fmtTime(b.startTime)} to ${fmtTime(b.endTime)}, ${b.status.toLowerCase()}`}
            />
          ))
        )}
        {selection && (
          <div
            className="block block-selected"
            style={{ left: `${pct(selection.start)}%`, width: `${pct(selection.end) - pct(selection.start)}%` }}
          />
        )}
        {cells.map((m) => (
          <button
            key={m}
            type="button"
            className="cell"
            style={{ left: `${pct(m)}%`, width: `${pct(m + STEP) - pct(m)}%` }}
            disabled={taken(m)}
            onClick={() => onPick(m)}
            aria-label={`Start at ${fmtTime(m)}`}
          />
        ))}
      </div>
      {axis && <TimeAxis />}
    </div>
  );
}
