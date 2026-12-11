export function getLocalTodayIso(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatSlotDate(dateValue) {
  if (!dateValue) return 'Date unavailable'
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  // Slot dates are stored at UTC midnight (YYYY-MM-DDT00:00:00.000Z),
  // so formatting in UTC prevents local timezone offsets from shifting the day.
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatTime12Hour(timeStr) {
  if (!timeStr) return ''
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr).trim())
  if (!match) return timeStr

  const hours24 = Number(match[1])
  const minutes = match[2]
  if (hours24 < 0 || hours24 > 23) return timeStr

  const period = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 || 12
  return `${hours12}:${minutes} ${period}`
}

export function formatTimeRange(startTime, endTime) {
  if (!startTime && !endTime) return 'Time unavailable'
  if (!endTime) return formatTime12Hour(startTime)
  return `${formatTime12Hour(startTime)} – ${formatTime12Hour(endTime)}`
}

export function formatDateTimeShort(dateValue) {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getInitials(name) {
  if (!name) return '?'
  const parts = String(name).trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase()
}
