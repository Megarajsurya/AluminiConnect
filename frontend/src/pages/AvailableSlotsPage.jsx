import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookingModal } from '../components/BookingModal.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useFetchData } from '../hooks/useFetchData.js'
import { slotApi } from '../services/api.js'
import { formatSlotDate, formatTimeRange } from '../utils/formatters.js'
import './WorkspacePages.css'

function AvailableSlotsPage() {
  const { data, setData, loading, error, refetch } = useFetchData(
    () => slotApi.getAvailableSlots(),
    { errorMessage: 'Unable to load available mentorship slots.' },
  )
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  const slots = useMemo(() => data?.slots || [], [data])

  const departments = useMemo(
    () =>
      [
        ...new Set(slots.map((slot) => slot.alumni?.department).filter(Boolean)),
      ].sort(),
    [slots],
  )

  const filteredSlots = useMemo(() => {
    const query = search.trim().toLowerCase()
    return slots.filter((slot) => {
      const mentorText = `${slot.alumni?.name || ''} ${slot.alumni?.company || ''} ${slot.alumni?.designation || ''} ${slot.alumni?.department || ''}`
        .toLowerCase()
      const matchesSearch = !query || mentorText.includes(query)
      const matchesDepartment =
        !departmentFilter || slot.alumni?.department === departmentFilter
      return matchesSearch && matchesDepartment
    })
  }, [slots, search, departmentFilter])

  const handleBookingSuccess = (_, bookedSlot) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            slots: (prev.slots || []).filter((item) => item._id !== bookedSlot._id),
          }
        : prev,
    )
    setSelectedSlot(null)
    setSuccessMessage(
      `Booking request sent to ${bookedSlot.alumni?.name || 'mentor'} for ${formatSlotDate(
        bookedSlot.date,
      )}.`,
    )
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Mentorship Schedule
          </p>
          <h1 className="page-title">Available Mentorship Slots</h1>
          <p className="page-subtitle">
            Pick an open session time published by alumni and send a mentorship
            request with your questions.
          </p>
        </div>

        <Link to="/student/bookings" className="btn btn-secondary">
          My Booking History
        </Link>
      </header>

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}{' '}
          <Link to="/student/bookings" className="section-link">
            Track status in My Bookings →
          </Link>
        </div>
      )}

      <section
        className="filter-toolbar filter-toolbar--slots"
        aria-label="Filter available slots"
      >
        <input
          type="search"
          className="filter-input"
          aria-label="Search slots by mentor, company, or role"
          placeholder="Search by mentor name, company, or designation..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          className="filter-select"
          aria-label="Filter slots by department"
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
        >
          <option value="">All departments</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={refetch}
          disabled={loading}
        >
          Refresh
        </button>
      </section>

      <div className="filter-meta-row">
        <span>
          {filteredSlots.length} open{' '}
          {filteredSlots.length === 1 ? 'slot' : 'slots'} available
        </span>
      </div>

      {loading && (
        <div className="loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading open mentorship slots...</span>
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

      {!loading && !error && filteredSlots.length > 0 && (
        <div className="cards-grid-3">
          {filteredSlots.map((slot) => (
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

              <div className="slot-card-mentor">
                <strong>{slot.alumni?.name || 'Alumni Mentor'}</strong>
                <span>
                  {[slot.alumni?.designation, slot.alumni?.company]
                    .filter(Boolean)
                    .join(' · ') || 'Industry Mentor'}
                </span>
                {slot.alumni?.department && <span>{slot.alumni.department}</span>}
              </div>

              <div className="slot-card-actions">
                {slot.alumni?._id && (
                  <Link
                    to={`/alumni/${slot.alumni._id}`}
                    className="section-link"
                  >
                    Mentor profile
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSuccessMessage('')
                    setSelectedSlot(slot)
                  }}
                >
                  Book Slot →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && filteredSlots.length === 0 && (
        <div className="empty-state">
          <h3>
            {slots.length === 0
              ? 'No available slots right now'
              : 'No slots match your search'}
          </h3>
          <p>
            {slots.length === 0
              ? 'Alumni mentors have not published open times yet, or all current slots are booked.'
              : 'Try clearing your search or department filter.'}
          </p>
          {(search || departmentFilter) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('')
                setDepartmentFilter('')
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {selectedSlot && (
        <BookingModal
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  )
}

export default AvailableSlotsPage
