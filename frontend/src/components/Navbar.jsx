import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getDashboardPathForRole } from '../utils/roles.js'
import './Navbar.css'

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    closeMenu()
    logout()
    navigate('/login')
  }

  const navLinks = !isAuthenticated
    ? [
        { to: '/#how-it-works', label: 'How it works', isAnchor: true },
        { to: '/login', label: 'Sign in' },
        { to: '/register/student', label: 'Student sign up' },
      ]
    : user?.role === 'alumni'
      ? [
          { to: '/alumni/dashboard', label: 'Dashboard' },
          { to: '/alumni/slots', label: 'My Slots' },
          { to: '/alumni/bookings', label: 'Booking Requests' },
          { to: '/profile', label: 'Profile' },
        ]
      : [
          { to: '/student/dashboard', label: 'Dashboard' },
          { to: '/alumni', label: 'Find Alumni' },
          { to: '/slots', label: 'Available Slots' },
          { to: '/student/bookings', label: 'My Bookings' },
          { to: '/profile', label: 'Profile' },
        ]

  const brandTarget = isAuthenticated ? getDashboardPathForRole(user?.role) : '/'

  return (
    <header className="navbar-wrapper">
      <div className="navbar-inner">
        <Link
          className="brand"
          to={brandTarget}
          onClick={closeMenu}
          aria-label="AlumniConnect home"
        >
          <span className="brand-mark" aria-hidden="true">
            A
          </span>
          <span>AlumniConnect</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
          <span className="navbar-toggle-bar" />
        </button>

        <nav
          className={`navbar-links ${menuOpen ? 'navbar-links--open' : ''}`}
          aria-label="Main navigation"
        >
          {navLinks.map((item) =>
            item.isAnchor ? (
              <a
                key={item.to}
                href={item.to}
                className="navbar-link"
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `navbar-link ${isActive ? 'navbar-link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}

          {!isAuthenticated ? (
            <Link
              to="/register/alumni"
              className="navbar-cta"
              onClick={closeMenu}
            >
              Become a Mentor <span aria-hidden="true">↗</span>
            </Link>
          ) : (
            <div className="navbar-user-group">
              <span className="navbar-role-pill">{user?.role}</span>
              <button
                type="button"
                className="navbar-logout"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
