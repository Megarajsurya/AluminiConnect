const parseTimeToMinutes = (timeStr) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || "").trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const formatTimeHHMM = (minutes) => {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");
  return `${hours}:${mins}`;
};

const normalizeSlotDate = (dateInput) => {
  const raw = String(dateInput || "").trim();
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    if (
      utcDate.getUTCFullYear() !== year ||
      utcDate.getUTCMonth() !== month - 1 ||
      utcDate.getUTCDate() !== day
    ) {
      return null;
    }
    return utcDate;
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
};

const getTodayUtcMidnight = (now = new Date()) => {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

const isSlotUpcoming = (slot, now = new Date()) => {
  const slotDate = normalizeSlotDate(slot?.date);
  if (!slotDate) return false;

  const todayUtc = getTodayUtcMidnight(now);
  const slotTimeMs = slotDate.getTime();
  const todayMs = todayUtc.getTime();

  if (slotTimeMs > todayMs) return true;
  if (slotTimeMs < todayMs) return false;

  const startMinutes = parseTimeToMinutes(slot.startTime);
  if (startMinutes === null) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return startMinutes > currentMinutes;
};

module.exports = {
  parseTimeToMinutes,
  formatTimeHHMM,
  normalizeSlotDate,
  getTodayUtcMidnight,
  isSlotUpcoming,
};
