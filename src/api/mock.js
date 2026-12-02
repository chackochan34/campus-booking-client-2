// Browser-only stand-in for the backend. It keeps data in localStorage and applies the
// same rules the real server must apply (conflict check, blocked dates, roles).
import { addDays, todayISO } from '../utils/campus.js';

const KEY = 'campus-mock-db-v2';
const H = 60;

const delay = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120));
const err = (status, message) => ({ response: { status, data: { message } } });
const uid = () => Math.random().toString(36).slice(2, 10);
const overlap = (a, b) => a.startTime < b.endTime && a.endTime > b.startTime;

function seed() {
  const t = todayISO();
  const n = addDays(t, 1);
  const bk = (id, facility, date, s, e, user, purpose, status) => ({
    _id: id, facility, date, startTime: s * H, endTime: e * H, user, purpose, status,
    details: {}, remarks: '', createdAt: new Date().toISOString(),
  });
  return {
    users: [
      { _id: 'u1', name: 'Meera Joseph', email: 'admin@college.edu', password: 'admin123', role: 'admin', department: 'Administration' },
      { _id: 'u2', name: 'Rahul Menon', email: 'incharge@college.edu', password: 'incharge123', role: 'incharge', department: 'Computer Science' },
      { _id: 'u3', name: 'Prof. Nair', email: 'faculty@college.edu', password: 'faculty123', role: 'faculty', department: 'Biology' },
      { _id: 'u4', name: 'Anu Thomas', email: 'student@college.edu', password: 'student123', role: 'student', department: 'Computer Science' },
      { _id: 'u5', name: 'Dr. Anita Roy', email: 'faculty2@college.edu', password: 'faculty123', role: 'faculty', department: 'Computer Science' },
    ],
    facilities: [
      { _id: 'f1', name: 'Computer Lab 1', type: 'COMPUTER_LAB', capacity: 60, location: 'Block A, second floor', equipment: ['60 PCs', 'Projector'], status: 'ACTIVE' },
      { _id: 'f2', name: 'Computer Lab 2', type: 'COMPUTER_LAB', capacity: 40, location: 'Block A, third floor', equipment: ['40 PCs'], status: 'ACTIVE' },
      { _id: 'f3', name: 'Biology Lab', type: 'BIOLOGY_LAB', capacity: 30, location: 'Science block, ground floor', equipment: ['Microscopes', 'Specimen cabinet'], status: 'ACTIVE' },
      { _id: 'f4', name: 'Chemistry Lab', type: 'CHEMISTRY_LAB', capacity: 30, location: 'Science block, first floor', equipment: ['Fume hoods'], status: 'ACTIVE' },
      { _id: 'f5', name: 'Main Auditorium', type: 'AUDITORIUM', capacity: 500, location: 'Central block', equipment: ['Microphone', 'Projector', 'Air conditioning'], status: 'ACTIVE' },
      { _id: 'f6', name: 'Playground', type: 'PLAYGROUND', capacity: 200, location: 'Behind the library', equipment: ['Floodlights'], status: 'ACTIVE' },
    ],
    bookings: [
      bk('b1', 'f1', t, 9, 11, 'u3', 'BCA practical, semester 3', 'APPROVED'),
      bk('b2', 'f1', t, 14, 16, 'u5', 'Final year project review', 'PENDING'),
      bk('b3', 'f3', t, 10, 12.5, 'u3', 'Botany practical', 'APPROVED'),
      bk('b4', 'f5', t, 11, 13, 'u2', 'Tech fest rehearsal', 'APPROVED'),
      bk('b5', 'f5', t, 15, 17, 'u5', 'Guest lecture on data science', 'PENDING'),
      bk('b6', 'f6', t, 16, 18, 'u3', 'Football practice', 'APPROVED'),
      bk('b7', 'f2', n, 10, 13, 'u3', 'Exam preparation', 'APPROVED'),
    ],
    blocked: [{ _id: 'x1', facility: 'f4', date: addDays(t, 2), reason: 'Equipment maintenance' }],
  };
}

function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to a fresh database */
  }
  const db = seed();
  save(db);
  return db;
}

const pub = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, department: u.department });

function need(db, roles) {
  const token = localStorage.getItem('token') || '';
  const u = db.users.find((x) => `mock-${x._id}` === token);
  if (!u) throw err(401, 'Sign in to continue.');
  if (roles && !roles.includes(u.role)) throw err(403, 'This action is open to faculty and staff only.');
  return u;
}

function populate(db, b) {
  const u = db.users.find((x) => x._id === b.user) || {};
  const f = db.facilities.find((x) => x._id === b.facility) || {};
  return {
    ...b,
    user: { _id: u._id, name: u.name, role: u.role, department: u.department },
    facility: { _id: f._id, name: f.name, type: f.type },
  };
}

const mock = {
  async login({ email, password }) {
    const db = load();
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
    if (!u) throw err(401, 'Email or password is incorrect.');
    return delay({ token: `mock-${u._id}`, user: pub(u) });
  },

  async register({ name, email, password, role, department }) {
    const db = load();
    if (db.users.some((x) => x.email.toLowerCase() === String(email).toLowerCase())) {
      throw err(409, 'An account with this email already exists.');
    }
    const u = {
      _id: uid(), name, email, password, department,
      role: ['student', 'faculty'].includes(role) ? role : 'student',
    };
    db.users.push(u);
    save(db);
    return delay({ token: `mock-${u._id}`, user: pub(u) });
  },

  async getFacilities() {
    return delay(load().facilities);
  },

  async createFacility(body) {
    const db = load();
    need(db, ['admin']);
    const f = { _id: uid(), status: 'ACTIVE', equipment: [], ...body };
    db.facilities.push(f);
    save(db);
    return delay(f);
  },

  async updateFacility(id, patch) {
    const db = load();
    need(db, ['admin']);
    const f = db.facilities.find((x) => x._id === id);
    if (!f) throw err(404, 'Facility not found.');
    Object.assign(f, patch);
    save(db);
    return delay(f);
  },

  async getAvailability(id, date) {
    const db = load();
    const blocked = db.blocked.find((b) => b.facility === id && b.date === date) || null;
    const booked = db.bookings
      .filter((b) => b.facility === id && b.date === date && ['PENDING', 'APPROVED'].includes(b.status))
      .map(({ startTime, endTime, status }) => ({ startTime, endTime, status }));
    return delay({ booked, blocked: blocked ? { reason: blocked.reason } : null });
  },

  async createBooking({ facility, date, startTime, endTime, purpose, details }) {
    const db = load();
    const u = need(db, ['faculty', 'incharge', 'admin']);
    const f = db.facilities.find((x) => x._id === facility);
    if (!f) throw err(404, 'Facility not found.');
    if (f.status !== 'ACTIVE') throw err(400, 'This facility is under maintenance.');
    if (!(endTime > startTime)) throw err(400, 'The end time must be after the start time.');
    if (date < todayISO()) throw err(400, 'Choose today or a later date.');
    const closed = db.blocked.find((b) => b.facility === facility && b.date === date);
    if (closed) throw err(409, `Closed on this date: ${closed.reason}.`);
    const clash = db.bookings.some(
      (b) => b.facility === facility && b.date === date && b.status === 'APPROVED' && overlap(b, { startTime, endTime })
    );
    if (clash) throw err(409, 'That time overlaps an approved booking. Pick another slot.');
    const b = {
      _id: uid(), user: u._id, facility, date, startTime, endTime, purpose,
      details: details || {}, status: 'PENDING', remarks: '', createdAt: new Date().toISOString(),
    };
    db.bookings.push(b);
    save(db);
    return delay(populate(db, b));
  },

  async myBookings() {
    const db = load();
    const u = need(db);
    const list = db.bookings
      .filter((b) => b.user === u._id)
      .sort((a, b) => (a.date === b.date ? b.startTime - a.startTime : a.date < b.date ? 1 : -1))
      .map((b) => populate(db, b));
    return delay(list);
  },

  async cancelBooking(id) {
    const db = load();
    const u = need(db);
    const b = db.bookings.find((x) => x._id === id && x.user === u._id);
    if (!b) throw err(404, 'Booking not found.');
    if (!['PENDING', 'APPROVED'].includes(b.status)) throw err(400, 'This booking can no longer be cancelled.');
    b.status = 'CANCELLED';
    save(db);
    return delay(populate(db, b));
  },

  async pendingBookings() {
    const db = load();
    need(db, ['admin', 'incharge']);
    const list = db.bookings
      .filter((b) => b.status === 'PENDING')
      .sort((a, b) => (a.date === b.date ? a.startTime - b.startTime : a.date < b.date ? -1 : 1))
      .map((b) => populate(db, b));
    return delay(list);
  },

  async decide(id, status, remarks) {
    const db = load();
    need(db, ['admin', 'incharge']);
    const b = db.bookings.find((x) => x._id === id);
    if (!b) throw err(404, 'Booking not found.');
    if (b.status !== 'PENDING') throw err(400, 'This request has already been decided.');
    if (status === 'APPROVED') {
      const clash = db.bookings.some(
        (x) => x._id !== b._id && x.facility === b.facility && x.date === b.date && x.status === 'APPROVED' && overlap(x, b)
      );
      if (clash) throw err(409, 'Another approved booking overlaps this time. Reject this request instead.');
    }
    b.status = status;
    b.remarks = remarks || '';
    save(db);
    return delay(populate(db, b));
  },

  async blockedDates() {
    const db = load();
    need(db, ['admin']);
    const list = db.blocked
      .map((b) => ({ ...b, facility: { _id: b.facility, name: db.facilities.find((f) => f._id === b.facility)?.name } }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    return delay(list);
  },

  async addBlocked({ facility, date, reason }) {
    const db = load();
    need(db, ['admin']);
    const row = { _id: uid(), facility, date, reason };
    db.blocked.push(row);
    save(db);
    return delay(row);
  },

  async removeBlocked(id) {
    const db = load();
    need(db, ['admin']);
    db.blocked = db.blocked.filter((b) => b._id !== id);
    save(db);
    return delay({ ok: true });
  },

  async usageReport() {
    const db = load();
    need(db, ['admin']);
    const byFacility = db.facilities.map((f) => {
      const own = db.bookings.filter((b) => b.facility === f._id && b.status === 'APPROVED');
      return { name: f.name, count: own.length, hours: own.reduce((s, b) => s + (b.endTime - b.startTime) / 60, 0) };
    });
    const byStatus = { PENDING: 0, APPROVED: 0, REJECTED: 0, CANCELLED: 0 };
    db.bookings.forEach((b) => { byStatus[b.status] += 1; });
    return delay({ total: db.bookings.length, byStatus, byFacility });
  },
};

export default mock;
