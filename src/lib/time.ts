export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Today at h:m local time. */
export function todayAt(h: number, m = 0, base = Date.now()) {
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/** Start/end of "this weekend": upcoming Saturday 00:00 → Sunday 23:59 (or now, if it's already the weekend). */
export function weekendRange(now = Date.now()) {
  const d = new Date(now);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (day === 0) start.setDate(start.getDate() - 1);
  else if (day !== 6) start.setDate(start.getDate() + (6 - day));
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return { start: Math.max(start.getTime(), now), end: end.getTime() };
}

/** "Tonight": from 5pm today (or now, if later) until 4am. */
export function tonightRange(now = Date.now()) {
  const d = new Date(now);
  const fourAm = new Date(now);
  if (d.getHours() < 4) {
    fourAm.setHours(4, 0, 0, 0);
    return { start: now, end: fourAm.getTime() };
  }
  fourAm.setDate(fourAm.getDate() + 1);
  fourAm.setHours(4, 0, 0, 0);
  return { start: Math.max(todayAt(17, 0, now), now), end: fourAm.getTime() };
}

/** A time tonight at h:m, or (if that's too soon / passed) a short hop from now so it stays "tonight". */
export function tonightAt(h: number, m: number, fallbackMin: number, now = Date.now()) {
  const t = todayAt(h, m, now);
  const r = tonightRange(now);
  if (t > now + 65 * MIN && t >= r.start && t < r.end) return t;
  return Math.min(now + fallbackMin * MIN, r.end - 10 * MIN);
}

/** Upcoming Saturday/Sunday at h:m. day: 6 = Sat, 0 = Sun. */
export function weekendAt(day: 6 | 0, h: number, m = 0, now = Date.now()) {
  const { start } = weekendRange(now);
  const sat = new Date(start);
  sat.setHours(0, 0, 0, 0);
  if (sat.getDay() === 0) sat.setDate(sat.getDate() - 1);
  const target = new Date(sat);
  if (day === 0) target.setDate(target.getDate() + 1);
  target.setHours(h, m, 0, 0);
  let t = target.getTime();
  if (t < now + 2 * HOUR) t = now + 3 * HOUR + (day === 0 ? 2 * HOUR : 0);
  return t;
}

export function formatCountdown(ms: number) {
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (d > 0) return `${d}d ${h}h ${pad(m)}m`;
  if (h > 0) return `${h}h ${pad(m)}m ${pad(sec)}s`;
  return `${pad(m)}:${pad(sec)}`;
}

export function formatStart(t: number, now = Date.now()) {
  const d = new Date(t);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const today = new Date(now);
  const tomorrow = new Date(now + DAY);
  if (d.toDateString() === today.toDateString()) return `Today · ${time}`;
  if (d.toDateString() === tomorrow.toDateString()) return `Tomorrow · ${time}`;
  return `${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · ${time}`;
}

export function timeAgo(t: number, now = Date.now()) {
  const s = Math.max(1, Math.floor((now - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function greeting(now = Date.now()) {
  const h = new Date(now).getHours();
  if (h < 5) return 'Up late?';
  if (h < 12) return 'Good morning.';
  if (h < 17) return 'Good afternoon.';
  return 'Good evening.';
}
