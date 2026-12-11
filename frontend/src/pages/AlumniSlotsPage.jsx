import { useMemo, useState } from 'react'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { useFetchData } from '../hooks/useFetchData.js'
import { getErrorMessage, slotApi } from '../services/api.js'
import {
  formatSlotDate,
  formatTimeRange,
  getLocalTodayIso,
} from '../utils/formatters.js'
import './WorkspacePages.css'

const SLOT_TABS = ['all', 'available', 'booked']

function AlumniSlotsPage() {
  const { data, setData, loading, error, refetch } = useFetchData(
    () => slotApi.getMySlots(),
    { errorMessage: 'Unable to load your mentorship slots.' },
  )

  const [todayIso] = useState(() => getLocalTodayIso())

  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')

  const slots = useMemo(() => data?.slots || [], [data])

  const counts = useMemo(
    () =>
      slots.reduce(
        (acc, slot) => {
          acc.all += 1
          if (acc[slot.status] !== undefined) {
            acc[slot.status] += 1
          }
          return acc
        },
        { all: 0, available: 0, booked: 0 },
      ),
    [slots],
  )

  const filteredSlots = useMemo(() => {
    if (statusFilter === 'all') return slots
    return slots.filter((slot) => slot.status === statusFilter)
  }, [slots, statusFilter])

  const handleCreateSlot = async (event) => {
    event.preventDefault()
    setFormError('')
    setFormSuccess('')

    if (!date || !startTime || !endTime) {
      setFormError('Please choose a date, start time, and end time.')
      return
    }

    const currentToday = getLocalTodayIso()
    if (date < currentToday) {
      setFormError('Cannot create a mentorship slot in the past.')
      return
    }

    if (date === currentToday) {
      const now = new Date()
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`
      if (startTime <= currentTime) {
        setFormError('Please choose a start time later than the current time.')
        return
      }
    }

    if (startTime >= endTime) {
      setFormError('End time must be after start time.')
      return
    }

    setSubmitting(true)
    try {
      const response = await slotApi.createSlot({ date, startTime, endTime })
      const createdSlot = response.slot
      setData((prev) => {
        const current = prev?.slots || []
        const updated = [...current, createdSlot].sort((a, b) => {
          const dateDiff = new Date(a.date) - new Date(b.date)
          if (dateDiff !== 0) return dateDiff
          return a.startTime.localeCompare(b.startTime)
        })
        return { ...(prev || {}), slots: updated }
      })
      setDate('')
      setStartTime('')
      setEndTime('')
      setFormSuccess(
        `Slot published for ${formatSlotDate(createdSlot.date)} (${formatTimeRange(
          createdSlot.startTime,
          createdSlot.endTime,
        )}).`,
      )
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to create slot.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">
            <span className="page-eyebrow-dot" aria-hidden="true" />
            Availability Manager
          </p>
          <h1 className="page-title">My Mentorship Slots</h1>
          <p className="page-subtitle">
            Publish open time slots for students and monitor which sessions are
            available or already booked.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <section className="surface-card" aria-labelledby="create-slot-heading">
          <h2 id="create-slot-heading" className="section-title" style={{ marginBottom: '16px' }}>
            Create New Slot
          </h2>

          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="alert alert-success" role="status">
              {formSuccess}
            </div>
          )}

          <form className="form-stack" onSubmit={handleCreateSlot} noValidate>
            <div className="form-field">
              <label htmlFor="slot-date">Session date *</label>
              <input
                id="slot-date"
                type="date"
                min={todayIso}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="slot-start">Start time *</label>
                <input
                  id="slot-start"
                  type="time"
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="slot-end">End time *</label>
                <input
                  id="slot-end"
                  type="time"
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Publishing slot...' : 'Publish Mentorship Slot'}
            </button>
          </form>
        </section>

        <section aria-labelledby="published-slots-heading">
          <div className="section-header-row">
            <h2 id="published-slots-heading" className="section-title">
              Published Slots ({slots.length})
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={refetch}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter slots by status">
            {SLOT_TABS.map((tab) => (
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
              <span>Loading your slots...</span>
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
            <div className="bookings-list">
              {filteredSlots.map((slot) => (
                <article className="slot-card" key={slot._id}>
                  <div className="slot-card-head" style={{ borderBottom: 0, paddingBottom: 0 }}>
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
                </article>
              ))}
            </div>
          )}

          {!loading && !error && filteredSlots.length === 0 && (
            <div className="empty-state">
              <h3>
                {slots.length === 0
                  ? 'No slots published yet'
                  : `No ${statusFilter} slots`}
              </h3>
              <p>
                {slots.length === 0
                  ? 'Use the form on the left to add your first open mentorship time.'
                  : 'Switch tabs above to inspect your other slots.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AlumniSlotsPage
