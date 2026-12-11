import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useFetchData } from '../hooks/useFetchData.js'
import { bookingApi } from '../services/api.js'
import {
  formatDateTimeShort,
  formatSlotDate,
  formatTimeRange,
} from '../utils/formatters.js'
import './WorkspacePages.css'

const STATUS_TABS = ['all', 'pending', 'accepted', 'rejected']

function StudentBookingsPage() {
  const { data, loading, error, refetch } = useFetchData(
    () => bookingApi.getMyBookings(),
    { errorMessage: 'Unable to load your booking history.' },
  )
  const [statusFilter, setStatusFilter] = useState('all')

  const bookings = useMemo(() => data?.bookings || [], [data])

  const counts = useMemo(() => {
    return bookings.reduce(
      (acc, item) => {
        acc.all += 1
        if (acc[item.status] !== undefined) {
          acc[item.status] += 1
        }
        return acc
      },
      { all: 0, pending: 0, accepted: 0, rejected: 0 },
    )
  }, [bookings])

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings
    return bookings.filter((booking) => booking.status === statusFilter)
  }, [bookings, statusFilter])

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Booking History
          </p>
          <h1 className="page-title">My Mentorship Bookings</h1>
          <p className="page-subtitle">
            Review every mentorship request you have sent and check whether the
            mentor has accepted or declined it.
          </p>
        </div>

        <Link to="/slots" className="btn btn-primary">
          Book Another Session
        </Link>
      </header>

      <div className="filter-tabs" role="tablist" aria-label="Filter bookings by status">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab}
            className={`filter-tab ${
              statusFilter === tab ? 'filter-tab--active' : ''
            }`}
            onClick={() => setStatusFilter(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)} ({counts[tab]})
          </button>
        ))}
      </div>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading your booking history...</span>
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

      {!loading && !error && filteredBookings.length > 0 && (
        <div className="bookings-list">
          {filteredBookings.map((booking) => (
            <article className="booking-item" key={booking._id}>
              <div className="booking-item-top">
                <div>
                  <h2 className="booking-subject">{booking.subject}</h2>
                  <p className="booking-submeta">
                    Mentor: <strong>{booking.alumni?.name || 'Alumni Mentor'}</strong>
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
                {booking.createdAt && (
                  <span>
                    <strong>Requested:</strong>{' '}
                    {formatDateTimeShort(booking.createdAt)}
                  </span>
                )}
                {booking.status === 'accepted' && booking.alumni?.email && (
                  <span>
                    <strong>Mentor Email:</strong> {booking.alumni.email}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && filteredBookings.length === 0 && (
        <div className="empty-state">
          <h3>
            {bookings.length === 0
              ? 'You have not booked any sessions yet'
              : `No ${statusFilter} bookings`}
          </h3>
          <p>
            {bookings.length === 0
              ? 'Browse available alumni slots and submit your first mentorship request.'
              : 'Switch tabs above to view bookings with another status.'}
          </p>
          {bookings.length === 0 ? (
            <Link to="/slots" className="btn btn-primary">
              Browse Available Slots
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStatusFilter('all')}
            >
              Show all bookings
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default StudentBookingsPage
