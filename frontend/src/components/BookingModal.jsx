import { useEffect, useState } from 'react'
import { bookingApi, getErrorMessage } from '../services/api.js'
import { formatSlotDate, formatTimeRange } from '../utils/formatters.js'
import './BookingModal.css'

export function BookingModal({ slot, mentorName, mentorMeta, onClose, onSuccess }) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, submitting])

  if (!slot) return null

  const resolvedName = mentorName || slot.alumni?.name || 'Alumni Mentor'
  const resolvedMeta =
    mentorMeta ||
    [slot.alumni?.designation, slot.alumni?.company].filter(Boolean).join(' · ')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!subject.trim()) {
      setError('Please enter a session topic or subject.')
      return
    }

    setSubmitting(true)
    try {
      const data = await bookingApi.createBooking({
        slotId: slot._id,
        subject: subject.trim(),
        message: message.trim(),
      })
      onSuccess(data.booking, slot)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to send booking request.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose()
        }
      }}
    >
      <section
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close booking dialog"
          disabled={submitting}
          onClick={onClose}
        >
          ×
        </button>

        <p className="page-eyebrow">
          <span className="page-eyebrow-dot" aria-hidden="true" />
          Request mentorship session
        </p>
        <h2 id="booking-modal-title" className="modal-title">
          Book a session with {resolvedName}
        </h2>

        <div className="modal-slot-summary">
          <strong>{formatSlotDate(slot.date)}</strong>
          <span>{formatTimeRange(slot.startTime, slot.endTime)}</span>
          {resolvedMeta && <span>{resolvedMeta}</span>}
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="booking-subject">Session topic / subject *</label>
            <input
              id="booking-subject"
              name="subject"
              type="text"
              placeholder="e.g. Campus placement & DSA interview prep"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="booking-message">Questions or context (optional)</label>
            <textarea
              id="booking-message"
              name="message"
              rows={4}
              placeholder="Share your background, goals, or specific doubts you would like to discuss..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Sending request...' : 'Send booking request'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
