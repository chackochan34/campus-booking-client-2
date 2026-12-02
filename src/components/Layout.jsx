import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Crest from './Crest.jsx';
import { COLLEGE, mayBook } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../utils/campus.js';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const staff = user && ['admin', 'incharge'].includes(user.role);
  const booker = mayBook(user);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="utility">
        <div className="wrap utility-in">
          <span>{COLLEGE.phone}</span>
          <span className="util-mail">{COLLEGE.email}</span>
          <a className="util-right" href="#contact">Contact</a>
        </div>
      </div>

      <header className="site-header">
        <div className="wrap header-in">
          <Link to="/" className="identity">
            <Crest />
            <span className="identity-text">
              <strong>{COLLEGE.name}</strong>
              <span>{COLLEGE.portal}</span>
            </span>
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            Menu
          </button>
          <div id="site-nav" className={`site-nav${open ? ' open' : ''}`}>
            <nav aria-label="Main">
              <NavLink to="/" end>Home</NavLink>
              <NavLink to="/facilities">Facilities</NavLink>
              <NavLink to="/availability">Availability</NavLink>
              {booker && <NavLink to="/book">Book a facility</NavLink>}
              {user && booker && <NavLink to="/my">My bookings</NavLink>}
              {staff && <NavLink to="/approvals">Approvals</NavLink>}
              {user?.role === 'admin' && <NavLink to="/admin">Manage</NavLink>}
            </nav>
            <div className="account">
              {user ? (
                <>
                  <span className="who-name">
                    {user.name}
                    <small>{ROLE_LABELS[user.role]}</small>
                  </span>
                  <button
                    className="btn btn-quiet"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link className="btn" to="/login">Sign in</Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="main" className={pathname === '/' ? '' : 'page'}>
        <Outlet />
      </main>

      <footer id="contact" className="site-footer">
        <div className="wrap footer-in">
          <div>
            <h2>{COLLEGE.name}</h2>
            <p>{COLLEGE.address}</p>
            <p>{COLLEGE.phone}</p>
            <p>{COLLEGE.email}</p>
          </div>
          <div>
            <h3>Facility booking</h3>
            <ul>
              <li><Link to="/facilities">Campus facilities</Link></li>
              <li><Link to="/availability">Check availability</Link></li>
              {booker && <li><Link to="/book">Book a facility</Link></li>}
            </ul>
          </div>
          <div>
            <h3>Opening hours</h3>
            <p>{COLLEGE.hours}</p>
            <p>Requests are reviewed by the facility in-charge.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
