import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getDashboardPathForRole } from '../utils/roles.js'
import './Footer.css'

export function Footer() {
  const { user, isAuthenticated } = useAuth()

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Link
          className="brand footer-brand"
          to={isAuthenticated ? getDashboardPathForRole(user?.role) : '/'}
        >
          <span className="brand-mark" aria-hidden="true">
            A
          </span>
          <span>AlumniConnect</span>
        </Link>

        <p className="footer-tagline">Experience shared. Possibility opened.</p>

        <div className="footer-links">
          {!isAuthenticated ? (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register/student">Students</Link>
              <Link to="/register/alumni">Alumni Mentors</Link>
            </>
          ) : (
            <>
              <Link to={getDashboardPathForRole(user?.role)}>Dashboard</Link>
              <Link to="/profile">Profile</Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
