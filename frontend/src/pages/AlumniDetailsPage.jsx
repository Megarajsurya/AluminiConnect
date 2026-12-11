import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookingModal } from '../components/BookingModal.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useFetchData } from '../hooks/useFetchData.js'
import { userApi } from '../services/api.js'
import {
  formatSlotDate,
  formatTimeRange,
  getInitials,
} from '../utils/formatters.js'
import './WorkspacePages.css'

function AlumniDetailsPage() {
  const { alumniId } = useParams()
  const { data, setData, loading, error, refetch } = useFetchData(
    () => userApi.getAlumniById(alumniId),
    { errorMessage: 'Unable to load alumni profile.', resetKey: alumniId },
  )
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  const alumni = data?.alumni || null
  const availableSlots = data?.availableSlots || []

  const handleBookingSuccess = (_, bookedSlot) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            availableSlots: (prev.availableSlots || []).filter(
              (slot) => slot._id !== bookedSlot._id,
            ),
          }
        : prev,
    )
    setSelectedSlot(null)
    setSuccessMessage(
      `Booking request sent for ${formatSlotDate(bookedSlot.date)} (${formatTimeRange(
        bookedSlot.startTime,
        bookedSlot.endTime,
      )}).`,
    )
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: '20px' }}>
        <Link to="/alumni" className="section-link">
          ← Back to Alumni Directory
        </Link>
      </div>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading mentor profile...</span>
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

      {!loading && !error && alumni && (
        <>
          <section className="surface-card mentor-profile-banner">
            <div className="mentor-profile-main">
              <div className="mentor-avatar mentor-avatar--lg" aria-hidden="true">
                {getInitials(alumni.name)}
              </div>
              <div>
                <p className="page-eyebrow">
                  <span className="page-eyebrow-dot" aria-hidden="true" />
                  Alumni Mentor
                </p>
                <h1 className="page-title">{alumni.name}</h1>
                <div className="mentor-profile-facts">
                  {alumni.designation && <span>{alumni.designation}</span>}
                  {alumni.company && (
                    <span>
                      at <strong>{alumni.company}</strong>
                    </span>
                  )}
                  {alumni.department && <span>· {alumni.department}</span>}
                </div>
              </div>
            </div>

            <span
              className={`slot-count-pill ${
                availableSlots.length > 0 ? 'slot-count-pill--open' : ''
              }`}
            >
              {availableSlots.length}{' '}
              {availableSlots.length === 1 ? 'available slot' : 'available slots'}
            </span>
          </section>

          {successMessage && (
            <div className="alert alert-success" role="status">
              {successMessage}{' '}
              <Link to="/student/bookings" className="section-link">
                View my bookings →
              </Link>
            </div>
          )}

          <section aria-labelledby="mentor-slots-title">
            <div className="section-header-row">
              <h2 id="mentor-slots-title" className="section-title">
                Available Mentorship Slots
              </h2>
            </div>

            {availableSlots.length > 0 ? (
              <div className="cards-grid-3">
                {availableSlots.map((slot) => (
                  <article className="slot-card" key={slot._id}>
                    <div className="slot-card-head">
                      <div>
                        <span className="slot-card-date">
                          {formatSlotDate(slot.date)}
                        </span>
                        <span className="slot-card-time">
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </span>
                      </div>
                      <StatusBadge status={slot.status} />
                    </div>

                    <div className="slot-card-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => {
                          setSuccessMessage('')
                          setSelectedSlot(slot)
                        }}
                      >
                        Request Session →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No open slots right now</h3>
                <p>
                  {alumni.name} does not have any available mentorship slots at
                  the moment. Browse other mentors or check all open slots.
                </p>
                <Link to="/slots" className="btn btn-primary">
                  Browse All Open Slots
                </Link>
              </div>
            )}
          </section>

          {selectedSlot && (
            <BookingModal
              slot={selectedSlot}
              mentorName={alumni.name}
              mentorMeta={[alumni.designation, alumni.company]
                .filter(Boolean)
                .join(' · ')}
              onClose={() => setSelectedSlot(null)}
              onSuccess={handleBookingSuccess}
            />
          )}
        </>
      )}
    </div>
  )
}

export default AlumniDetailsPage
