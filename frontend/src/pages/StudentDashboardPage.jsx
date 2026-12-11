import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useAuth } from '../context/useAuth.js'
import { useFetchData } from '../hooks/useFetchData.js'
import { userApi } from '../services/api.js'
import { formatSlotDate, formatTimeRange } from '../utils/formatters.js'
import './WorkspacePages.css'

function StudentDashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, refetch } = useFetchData(
    () => userApi.getStudentDashboard(),
    { errorMessage: 'Unable to load your student dashboard.' },
  )

  const stats = data?.stats || null
  const recentBookings = (data?.bookings || []).slice(0, 5)

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Student Dashboard
          </p>
          <h1 className="page-title">Welcome back, {user?.name}</h1>
          <p className="page-subtitle">
            Track your mentorship requests, connect with alumni mentors, and
            prepare for placements.
          </p>
        </div>

        <div className="header-actions">
          <Link to="/alumni" className="btn btn-secondary">
            Find Alumni
          </Link>
          <Link to="/slots" className="btn btn-primary">
            Browse Available Slots
          </Link>
        </div>
      </header>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading your dashboard...</span>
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
          <section className="stats-grid-dashboard" aria-label="Booking statistics">
            <article className="stat-tile">
              <span className="stat-tile-value">{stats.totalBookings}</span>
              <span className="stat-tile-label">Total Bookings</span>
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

          <section aria-labelledby="recent-bookings-heading">
            <div className="section-header-row">
              <h2 id="recent-bookings-heading" className="section-title">
                Recent Mentorship Bookings
              </h2>
              <Link to="/student/bookings" className="section-link">
                View all history →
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
                          With <strong>{booking.alumni?.name || 'Alumni Mentor'}</strong>
                          {booking.alumni?.designation
                            ? ` · ${booking.alumni.designation}`
                            : ''}
                          {booking.alumni?.company ? ` at ${booking.alumni.company}` : ''}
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
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No mentorship bookings yet</h3>
                <p>
                  Explore verified alumni mentors or pick an open mentorship slot
                  to request your first 1-on-1 conversation.
                </p>
                <div className="header-actions" style={{ justifyContent: 'center' }}>
                  <Link to="/alumni" className="btn btn-secondary">
                    Explore Alumni
                  </Link>
                  <Link to="/slots" className="btn btn-primary">
                    Find Open Slots
                  </Link>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default StudentDashboardPage
