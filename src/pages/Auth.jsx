import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { USE_MOCK } from '../api';
import { errMsg } from '../utils/campus.js';

const DEMO = [
  ['Admin', 'admin@college.edu', 'admin123'],
  ['In-charge', 'incharge@college.edu', 'incharge123'],
  ['Faculty', 'faculty@college.edu', 'faculty123'],
  ['Student (view only)', 'student@college.edu', 'student123'],
];

export default function Auth() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const destination = from ? `${from.pathname}${from.search || ''}` : '/';

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'faculty', department: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={destination} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
      navigate(destination);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>{mode === 'login' ? 'Sign in' : 'Create an account'}</h1>
      <p className="muted">Faculty sign in to request bookings. Students can check availability without an account.</p>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={mode === 'login'} className="tab" onClick={() => setMode('login')}>
          Sign in
        </button>
        <button role="tab" aria-selected={mode === 'register'} className="tab" onClick={() => setMode('register')}>
          Create account
        </button>
      </div>

      <form onSubmit={submit}>
        {mode === 'register' && (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" required value={form.name} onChange={set('name')} autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">College email</label>
          <input id="email" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={set('password')}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </div>
        {mode === 'register' && (
          <div className="row-2">
            <div className="field">
              <label htmlFor="role">I am a</label>
              <select id="role" value={form.role} onChange={set('role')}>
                <option value="faculty">Faculty member</option>
                <option value="student">Student</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="dept">Department</label>
              <input id="dept" required value={form.department} onChange={set('department')} />
            </div>
          </div>
        )}
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn btn-wide" disabled={busy}>
          {busy ? 'Please wait' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      {USE_MOCK && (
        <div className="demo">
          <h2>Demo accounts</h2>
          <ul className="list">
            {DEMO.map(([role, email, password]) => (
              <li key={role} className="demo-row">
                <span>
                  <strong>{role}</strong>
                  <br />
                  {email} / {password}
                </span>
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => {
                    setMode('login');
                    setForm({ ...form, email, password });
                  }}
                >
                  Fill in
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
