import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getErrorMessage } from '../services/api.js'
import '../pages/AuthPages.css'

export function RegisterForm({ role }) {
  const isAlumni = role === 'alumni'
  const { register } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    company: '',
    designation: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setError('Please fill in all required fields.')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (isAlumni && (!formData.company.trim() || !formData.designation.trim())) {
      setError('Please enter your company and designation so students know your role.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role,
        department: formData.department.trim(),
        ...(isAlumni
          ? {
              company: formData.company.trim(),
              designation: formData.designation.trim(),
            }
          : {}),
      }

      await register(payload)
      navigate('/login', {
        state: {
          registeredEmail: payload.email,
          successMessage: `Your ${role} account has been created. Please sign in to continue.`,
        },
      })
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <div className="auth-header">
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            {isAlumni ? 'Alumni Mentor Registration' : 'Student Registration'}
          </p>
          <h1 id="register-title">
            {isAlumni ? 'Share your experience' : 'Create your student account'}
          </h1>
          <p>
            {isAlumni
              ? 'Help college students navigate placements, interviews, and early career decisions.'
              : 'Connect with alumni mentors, explore available slots, and book guidance sessions.'}
          </p>
        </div>

        <div className="auth-role-tabs" role="navigation" aria-label="Account type">
          <Link
            to="/register/student"
            className={`auth-role-tab ${!isAlumni ? 'auth-role-tab--active' : ''}`}
          >
            Student
          </Link>
          <Link
            to="/register/alumni"
            className={`auth-role-tab ${isAlumni ? 'auth-role-tab--active' : ''}`}
          >
            Alumni Mentor
          </Link>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="reg-name">Full name *</label>
            <input
              id="reg-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder={isAlumni ? 'e.g. Ananya Rao' : 'e.g. Rahul Sharma'}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="reg-email">Email address *</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="reg-department">Department</label>
            <input
              id="reg-department"
              name="department"
              type="text"
              placeholder="e.g. Computer Science Engineering"
              value={formData.department}
              onChange={handleChange}
            />
          </div>

          {isAlumni && (
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="reg-company">Company *</label>
                <input
                  id="reg-company"
                  name="company"
                  type="text"
                  placeholder="e.g. Microsoft"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-designation">Designation *</label>
                <input
                  id="reg-designation"
                  name="designation"
                  type="text"
                  placeholder="e.g. Software Engineer II"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="reg-password">Password * (min. 6 characters)</label>
            <div className="password-input-wrap">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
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

          <div className="form-field">
            <label htmlFor="reg-confirm-password">Confirm password *</label>
            <input
              id="reg-confirm-password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={submitting}
          >
            {submitting
              ? 'Creating account...'
              : isAlumni
                ? 'Create Alumni Account'
                : 'Create Student Account'}
          </button>
        </form>

        <p className="auth-footer-note">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
      </section>
    </div>
  )
}
