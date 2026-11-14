import type { ClassMeeting } from '../types';
import { fmtClock } from './duke';

/** Weekday buttons in the order students write them (MWF, TuTh). */
export const WEEKDAYS = [
  { day: 1, short: 'M', label: 'Monday' },
  { day: 2, short: 'Tu', label: 'Tuesday' },
  { day: 3, short: 'W', label: 'Wednesday' },
  { day: 4, short: 'Th', label: 'Thursday' },
  { day: 5, short: 'F', label: 'Friday' },
  { day: 6, short: 'Sa', label: 'Saturday' },
  { day: 0, short: 'Su', label: 'Sunday' },
];

/** [1, 3, 5] -> "MWF", [2, 4] -> "TuTh" */
export const fmtDays = (days: number[]) => WEEKDAYS.filter((w) => days.includes(w.day)).map((w) => w.short).join('');

/** "TuTh 2:00–4:00 PM" */
export function fmtClassTime(c: ClassMeeting) {
  const a = fmtClock(c.start);
  const b = fmtClock(c.end);
  const sameHalf = a.slice(-2) === b.slice(-2);
  return `${fmtDays(c.days)} ${sameHalf ? a.slice(0, -3) : a}–${b}`;
}

/** "asl101" or "Asl 101" -> "ASL 101". Returns '' when it doesn't look like a JMU course number. */
export function normalizeCode(raw: string) {
  const m = raw.trim().toUpperCase().replace(/\s+/g, ' ').match(/^([A-Z]{2,5})\s?-?\s?(\d{3}[A-Z]?)$/);
  return m ? `${m[1]} ${m[2]}` : '';
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Checks a class before saving. Returns an error message, or '' when it's fine. */
export function classError(c: { code: string; days: number[]; start: string; end: string }, existing: ClassMeeting[]) {
  if (!normalizeCode(c.code)) return 'Use the subject and number, like ASL 101.';
  if (!c.days.length) return 'Pick the days it meets.';
  if (!c.start || !c.end) return 'Add the start and end time.';
  if (toMin(c.end) <= toMin(c.start)) return 'The end time needs to be after the start time.';
  const code = normalizeCode(c.code);
  const clash = existing.find((x) => x.code !== code && x.days.some((d) => c.days.includes(d)) && toMin(c.start) < toMin(x.end) && toMin(c.end) > toMin(x.start));
  if (clash) return `That overlaps ${clash.code} (${fmtClassTime(clash)}).`;
  return '';
}
