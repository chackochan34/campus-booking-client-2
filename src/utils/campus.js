// Opening hours of every facility, stored as minutes from midnight.
export const OPEN = 8 * 60;
export const CLOSE = 20 * 60;
export const STEP = 30;

const pad = (n) => String(n).padStart(2, '0');

export function fmtTime(m) {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(mm)} ${h >= 12 ? 'pm' : 'am'}`;
}

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());

export function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return toISO(new Date(y, m - 1, d + n));
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export const slotOptions = (from = OPEN, to = CLOSE) => {
  const list = [];
  for (let m = from; m <= to; m += STEP) list.push(m);
  return list;
};

export const TYPE_LABELS = {
  COMPUTER_LAB: 'Computer lab',
  BIOLOGY_LAB: 'Biology lab',
  PHYSICS_LAB: 'Physics lab',
  CHEMISTRY_LAB: 'Chemistry lab',
  AUDITORIUM: 'Auditorium',
  PLAYGROUND: 'Playground',
};
export const typeLabel = (t) => TYPE_LABELS[t] || t;
export const groupOf = (t) => (t.endsWith('_LAB') ? 'LABS' : t);

export const ROLE_LABELS = { admin: 'Admin', incharge: 'In-charge', faculty: 'Faculty', student: 'Student' };

export const errMsg = (e, fallback = 'Something went wrong. Try again.') => e?.response?.data?.message || fallback;

// Free minutes in a day, counting only approved bookings as taken.
export function freeMinutes(booked) {
  const spans = booked
    .filter((b) => b.status === 'APPROVED')
    .map((b) => [Math.max(b.startTime, OPEN), Math.min(b.endTime, CLOSE)])
    .sort((a, b) => a[0] - b[0]);
  let used = 0;
  let start = -1;
  let end = -1;
  for (const [s, e] of spans) {
    if (s > end) {
      if (end > start) used += end - start;
      start = s;
      end = e;
    } else {
      end = Math.max(end, e);
    }
  }
  if (end > start) used += end - start;
  return CLOSE - OPEN - used;
}

export function fmtHours(minutes) {
  const h = minutes / 60;
  return `${Number.isInteger(h) ? h : h.toFixed(1)} h`;
}
