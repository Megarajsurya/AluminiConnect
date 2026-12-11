import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useAuth } from '../context/useAuth.js'
import { useFetchData } from '../hooks/useFetchData.js'
import { bookingApi, userApi } from '../services/api.js'
import { formatSlotDate, formatTimeRange } from '../utils/formatters.js'
import './WorkspacePages.css'

function AlumniDashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, refetch } = useFetchData(
    async () => {
      const [dashboardData, bookingsData] = await Promise.all([
        userApi.getAlumniDashboard(),
        bookingApi.getAlumniBookings(),
      ])
      return {
        stats: dashboardData.stats,
        bookings: bookingsData.bookings || [],
      }
    },
    { errorMessage: 'Unable to load your alumni dashboard.' },
  )

  const stats = data?.stats || null
  const recentBookings = (data?.bookings || []).slice(0, 5)

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Alumni Mentor Dashboard
          </p>
          <h1 className="page-title">Welcome back, {user?.name}</h1>
          <p className="page-subtitle">
            Manage your mentorship schedule, review incoming student requests,
            and track your mentoring impact.
          </p>
        </div>

        <div className="header-actions">
          <Link to="/alumni/bookings" className="btn btn-secondary">
            Review Requests
          </Link>
          <Link to="/alumni/slots" className="btn btn-primary">
            Create Mentorship Slot
          </Link>
        </div>
      </header>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading your alumni dashboard...</span>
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

      {!loading && !error && stats && (
        <>
          <section
            className="stats-grid-dashboard"
            aria-label="Alumni mentorship statistics"
          >
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.totalSlots}</span>
              <span className="stat-tile-label">Total Slots Created</span>
            </article>
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.availableSlots}</span>
              <span className="stat-tile-label">Open Slots</span>
            </article>
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.pendingBookings}</span>
              <span className="stat-tile-label">Pending Requests</span>
            </article>
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.acceptedBookings}</span>
              <span className="stat-tile-label">Accepted Sessions</span>
            </article>
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.rejectedBookings}</span>
              <span className="stat-tile-label">Rejected Requests</span>
            </article>
          </section>

          <section aria-labelledby="alumni-activity-heading">
            <div className="section-header-row">
              <h2 id="alumni-activity-heading" className="section-title">
                Recent Mentorship Activity
              </h2>
              <Link to="/alumni/bookings" className="section-link">
                Manage all requests →
              </Link>
            </div>

            {recentBookings.length > 0 ? (
              <div className="bookings-list">
                {recentBookings.map((booking) => (
                  <article className="booking-item" key={booking._id}>
                    <div className="booking-item-top">
                      <div>
                        <h3 className="booking-subject">{booking.subject}</h3>
                        <p className="booking-submeta">
                          Requested by{' '}
                          <strong>{booking.student?.name || 'Student'}</strong>
                          {booking.student?.department
                            ? ` · ${booking.student.department}`
                            : ''}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>

                    {booking.message && (
                      <p className="booking-message">{booking.message}</p>
                    )}

                    <div className="booking-details-row">
                      <span>
                        <strong>Session Date:</strong>{' '}
                        {formatSlotDate(booking.slot?.date)}
                      </span>
                      <span>
                        <strong>Time:</strong>{' '}
                        {formatTimeRange(
                          booking.slot?.startTime,
                          booking.slot?.endTime,
                        )}
                      </span>
                      {booking.student?.email && (
                        <span>
                          <strong>Student Email:</strong> {booking.student.email}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No student booking requests yet</h3>
                <p>
                  Publish an available mentorship slot so students can discover
                  your profile and request a session.
                </p>
                <Link to="/alumni/slots" className="btn btn-primary">
                  Create Your First Slot
                </Link>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default AlumniDashboardPage
