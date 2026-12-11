import { useMemo, useState } from 'react'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useFetchData } from '../hooks/useFetchData.js'
import { bookingApi, getErrorMessage } from '../services/api.js'
import {
  formatDateTimeShort,
  formatSlotDate,
  formatTimeRange,
} from '../utils/formatters.js'
import './WorkspacePages.css'

const STATUS_TABS = ['all', 'pending', 'accepted', 'rejected']

function AlumniBookingsPage() {
  const { data, setData, loading, error, refetch } = useFetchData(
    () => bookingApi.getAlumniBookings(),
    { errorMessage: 'Unable to load booking requests.' },
  )
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  const bookings = useMemo(() => data?.bookings || [], [data])

  const counts = useMemo(
    () =>
      bookings.reduce(
        (acc, booking) => {
          acc.all += 1
          if (acc[booking.status] !== undefined) {
            acc[booking.status] += 1
          }
          return acc
        },
        { all: 0, pending: 0, accepted: 0, rejected: 0 },
      ),
    [bookings],
  )

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings
    return bookings.filter((booking) => booking.status === statusFilter)
  }, [bookings, statusFilter])

  const handleDecision = async (bookingId, nextStatus) => {
    setActionError('')
    setActionSuccess('')
    setUpdatingId(bookingId)

    try {
      const response = await bookingApi.updateBookingStatus(bookingId, nextStatus)
      const updatedBooking = response.booking

      setData((prev) => ({
        ...(prev || {}),
        bookings: (prev?.bookings || []).map((item) =>
          item._id === bookingId
            ? { ...item, status: updatedBooking.status }
            : item,
        ),
      }))

      setActionSuccess(
        nextStatus === 'accepted'
          ? 'Booking accepted! The student can now see your confirmation.'
          : 'Booking rejected. The mentorship slot has been reopened for other students.',
      )
    } catch (err) {
      setActionError(
        getErrorMessage(err, 'Unable to update booking status.'),
      )
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Mentorship Requests
          </p>
          <h1 className="page-title">Booking Management</h1>
          <p className="page-subtitle">
            Review student session topics and accept or decline incoming
            mentorship requests.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={refetch}
          disabled={loading}
        >
          Refresh
        </button>
      </header>

      <div className="filter-tabs" role="tablist" aria-label="Filter booking requests">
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

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="alert alert-success" role="status">
          {actionSuccess}
        </div>
      )}

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading booking requests...</span>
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
          {filteredBookings.map((booking) => {
            const isUpdating = updatingId === booking._id
            return (
              <article className="booking-item" key={booking._id}>
                <div className="booking-item-top">
                  <div>
                    <h2 className="booking-subject">{booking.subject}</h2>
                    <p className="booking-submeta">
                      Student:{' '}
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
                      <strong>Email:</strong> {booking.student.email}
                    </span>
                  )}
                  {booking.createdAt && (
                    <span>
                      <strong>Requested:</strong>{' '}
                      {formatDateTimeShort(booking.createdAt)}
                    </span>
                  )}
                </div>

                {booking.status === 'pending' && (
                  <div className="booking-item-actions">
                    <span className="page-subtitle" style={{ margin: 0, fontSize: '13px' }}>
                      Rejecting automatically makes this slot available again.
                    </span>
                    <div className="booking-action-buttons">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={Boolean(updatingId)}
                        onClick={() => handleDecision(booking._id, 'rejected')}
                      >
                        {isUpdating ? 'Updating...' : 'Reject'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={Boolean(updatingId)}
                        onClick={() => handleDecision(booking._id, 'accepted')}
                      >
                        {isUpdating ? 'Updating...' : 'Accept Request'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {!loading && !error && filteredBookings.length === 0 && (
        <div className="empty-state">
          <h3>
            {bookings.length === 0
              ? 'No booking requests yet'
              : `No ${statusFilter} requests`}
          </h3>
          <p>
            {bookings.length === 0
              ? 'When students request one of your mentorship slots, their request will appear here.'
              : 'Switch tabs above to inspect your other booking requests.'}
          </p>
        </div>
      )}
    </div>
  )
}

export default AlumniBookingsPage
