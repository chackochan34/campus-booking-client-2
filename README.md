# Facility Booking Portal: React frontend

A college-website style portal where **faculty book** labs, the auditorium and the playground,
and **everyone can check availability**. Built with React 18, Vite, React Router and Axios.
Styling is plain CSS in `src/index.css`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. By default the app runs in **demo mode**: all data lives in the browser
(localStorage), so it works with no backend. Demo accounts are listed on the sign-in page:

| Role | Email | Password | Can do |
|---|---|---|---|
| Admin | admin@college.edu | admin123 | Everything, including Manage |
| In-charge | incharge@college.edu | incharge123 | Book, approve or reject requests |
| Faculty | faculty@college.edu | faculty123 | Book, view and cancel own bookings |
| Student | student@college.edu | student123 | View availability only |

To reset the demo data, clear the site's localStorage.

## Make it your college

Edit `src/config.js`: college name, address, phone, email, opening hours, sample notices, and
`BOOK_ROLES` (who may book; default faculty, in-charge and admin). Replace the placeholder seal in
`src/components/Crest.jsx` with your logo. Colours and fonts are variables at the top of `src/index.css`.

## Pages

| Page | Who |
|---|---|
| Home: hero with live "Today on campus" panel, services, facilities, steps, notices | Everyone |
| Facilities: every space with capacity and equipment | Everyone |
| Availability: day timelines with filters and a date picker | Everyone |
| Book a facility, then pick the slot | Faculty, in-charge, admin (visitors are sent to sign in, then back) |
| My bookings | Faculty, in-charge, admin |
| Approvals | In-charge, admin |
| Manage: facilities, blocked dates, reports | Admin |

## Connect the Node.js / Express backend

Edit `.env`:

```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:5000/api
```

All calls go through `src/api/index.js`. JWT goes in the `Authorization: Bearer` header.
**`GET /facilities` and `GET /facilities/:id/availability` must be public** (no login), because visitors
and students use them.

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | /auth/login, /auth/register | public | return `{ token, user: { _id, name, email, role, department } }` |
| GET | /facilities | public | `[{ _id, name, type, capacity, location, equipment[], status }]` |
| POST, PUT | /facilities, /facilities/:id | admin | |
| GET | /facilities/:id/availability?date=YYYY-MM-DD | public | `{ booked: [{ startTime, endTime, status }], blocked: { reason } or null }` (PENDING and APPROVED) |
| POST | /bookings | faculty, in-charge, admin | body `{ facility, date, startTime, endTime, purpose, details }`; 409 with `{ message }` on a clash; 403 for students |
| GET | /bookings/my | signed in | `facility: { _id, name, type }` populated |
| PUT | /bookings/:id/cancel | owner | |
| GET | /bookings/pending | in-charge, admin | also populate `user: { name, role, department }` |
| PUT | /bookings/:id/approve, /bookings/:id/reject | in-charge, admin | body `{ remarks }`; approve re-checks for clashes |
| GET, POST, DELETE | /blocked-dates, /blocked-dates/:id | admin | list populates `facility: { _id, name }` |
| GET | /reports/usage | admin | `{ total, byStatus: { PENDING, APPROVED, REJECTED, CANCELLED }, byFacility: [{ name, count, hours }] }` |

Times are **minutes from midnight** (10:30 = 630); dates are `YYYY-MM-DD` strings.
Statuses: `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`. Roles: `admin`, `incharge`, `faculty`, `student`.
A booking conflicts when an APPROVED booking on the same facility and date has
`existing.startTime < new.endTime` and `existing.endTime > new.startTime`.
The server must always repeat this check, and enforce the role rules above; the frontend only hides buttons.

## Structure

```
src/
  config.js     college details, who can book, sample notices
  api/          index.js (Axios client) and mock.js (demo backend)
  components/   Layout, Crest, Icons, Timeline, FacilityGroups, StatusBadge, ProtectedRoute
  context/      AuthContext
  hooks/        useDayAvailability
  pages/        Home, Facilities, Availability, Auth, BookIndex, Book, MyBookings, Approvals, Admin
  utils/        campus.js (time, date and label helpers)
```
