import { useState } from 'react'
import { useAuth } from '../context/useAuth.js'
import { useFetchData } from '../hooks/useFetchData.js'
import { getErrorMessage, userApi } from '../services/api.js'
import { formatDateTimeShort, getInitials } from '../utils/formatters.js'
import './WorkspacePages.css'

function ProfilePage() {
  const { updateUser } = useAuth()
  const { data, setData, loading, error, refetch } = useFetchData(
    () => userApi.getProfile(),
    { errorMessage: 'Unable to load your profile.' },
  )

  const profile = data?.user || null
  const isAlumni = profile?.role === 'alumni'

  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')

  const formData = draft ?? {
    name: profile?.name || '',
    department: profile?.department || '',
    company: profile?.company || '',
    designation: profile?.designation || '',
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setDraft((prev) => ({
      ...(prev ?? formData),
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaveError('')
    setSaveSuccess('')

    if (!formData.name.trim()) {
      setSaveError('Name cannot be empty.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        name: formData.name.trim(),
        department: formData.department.trim(),
        ...(isAlumni
          ? {
              company: formData.company.trim(),
              designation: formData.designation.trim(),
            }
          : {}),
      }

      const response = await userApi.updateProfile(payload)
      updateUser(response.user)
      setData((prev) => ({ ...(prev || {}), user: response.user }))
      setDraft(null)
      setSaveSuccess('Your profile has been updated.')
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Unable to update your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-container page-container--narrow">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Account Settings
          </p>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">
            View your account details and keep your academic or professional
            profile up to date.
          </p>
        </div>
      </header>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading profile...</span>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={refetch}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && profile && (
        <div className="form-stack">
          <section
            className="surface-card mentor-profile-banner"
            style={{ marginBottom: 0 }}
          >
            <div className="mentor-profile-main">
              <div className="mentor-avatar mentor-avatar--lg" aria-hidden="true">
                {getInitials(formData.name || profile.name)}
              </div>
              <div>
                <h2 className="section-title">{formData.name || profile.name}</h2>
                <p className="booking-submeta" style={{ marginTop: '4px' }}>
                  {profile.email} ·{' '}
                  <strong style={{ textTransform: 'capitalize' }}>
                    {profile.role}
                  </strong>
                </p>
                {profile.createdAt && (
                  <p
                    className="booking-submeta"
                    style={{ fontSize: '13px', marginTop: '4px' }}
                  >
                    Member since {formatDateTimeShort(profile.createdAt)}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="surface-card" aria-labelledby="edit-profile-heading">
            <h2
              id="edit-profile-heading"
              className="section-title"
              style={{ marginBottom: '18px' }}
            >
              Edit Profile Information
            </h2>

            {saveError && (
              <div className="alert alert-error" role="alert">
                {saveError}
              </div>
            )}

            {saveSuccess && (
              <div className="alert alert-success" role="status">
                {saveSuccess}
              </div>
            )}

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="profile-name">Full name *</label>
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-email">Email address</label>
                  <input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    disabled
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="profile-department">Department</label>
                <input
                  id="profile-department"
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
                    <label htmlFor="profile-company">Company</label>
                    <input
                      id="profile-company"
                      name="company"
                      type="text"
                      placeholder="e.g. Microsoft"
                      value={formData.company}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="profile-designation">Designation</label>
                    <input
                      id="profile-designation"
                      name="designation"
                      type="text"
                      placeholder="e.g. Software Engineer II"
                      value={formData.designation}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default ProfilePage
