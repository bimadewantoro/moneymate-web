export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

export function nextOccurrence(date: Date, frequency: RecurrenceFrequency, interval = 1) {
  const next = new Date(date);
  const count = Math.max(1, Math.floor(interval));
  if (frequency === "daily") next.setDate(next.getDate() + count);
  if (frequency === "weekly") next.setDate(next.getDate() + count * 7);
  if (frequency === "monthly") {
    const day = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth() + count);
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(day, lastDay));
  }
  if (frequency === "yearly") {
    const month = next.getMonth();
    const day = next.getDate();
    next.setDate(1);
    next.setFullYear(next.getFullYear() + count);
    next.setMonth(month);
    const lastDay = new Date(next.getFullYear(), month + 1, 0).getDate();
    next.setDate(Math.min(day, lastDay));
  }
  return next;
}

export function occurrencesBetween(start: Date, end: Date, frequency: RecurrenceFrequency, interval = 1, limit = 24) {
  const dates: Date[] = [];
  let cursor = new Date(start);
  const ceiling = Math.min(100, Math.max(1, limit));
  while (cursor <= end && dates.length < ceiling) {
    dates.push(new Date(cursor));
    cursor = nextOccurrence(cursor, frequency, interval);
  }
  return dates;
}
