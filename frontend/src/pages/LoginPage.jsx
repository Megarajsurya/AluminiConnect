import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getErrorMessage } from '../services/api.js'
import { getDashboardPathForRole } from '../utils/roles.js'
import './AuthPages.css'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const registeredEmail = location.state?.registeredEmail || ''
  const registrationNotice = location.state?.successMessage || ''

  const [email, setEmail] = useState(registeredEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setSubmitting(true)
    try {
      const data = await login({
        email: email.trim().toLowerCase(),
        password,
      })

      const redirectTarget =
        location.state?.from?.pathname || getDashboardPathForRole(data.user.role)
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Please check your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="auth-header">
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Welcome back
          </p>
          <h1 id="login-title">Sign in to AlumniConnect</h1>
          <p>Access your mentorship dashboard, slots, and booking requests.</p>
        </div>

        {registrationNotice && !error && (
          <div className="alert alert-success" role="status">
            {registrationNotice}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <div className="password-input-wrap">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer-note">
          New to AlumniConnect?{' '}
          <Link to="/register/student">Register as Student</Link> or{' '}
          <Link to="/register/alumni">Alumni</Link>
        </p>
      </section>
    </div>
  )
}

export default LoginPage
