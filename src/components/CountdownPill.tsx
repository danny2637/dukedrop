import { formatCountdown } from '../lib/time';
import { useNow } from '../lib/useNow';

/** Live-updating countdown to a quest start. */
export function CountdownPill({ start, durationMin, compact }: { start: number; durationMin: number; compact?: boolean }) {
  const now = useNow(1000);
  const ms = start - now;
  const live = ms <= 0 && now < start + durationMin * 60_000;
  const ended = now >= start + durationMin * 60_000;
  const soon = ms > 0 && ms < 60 * 60_000;
  const text = ended ? 'Ended' : live ? 'Happening now' : `${compact ? '' : 'Starts in '}${formatCountdown(ms)}`;
  const tone = live
    ? 'bg-good text-white'
    : ended
      ? 'bg-surface2 text-muted'
      : soon
        ? 'bg-gold/90 text-[#3b2a0a]'
        : 'bg-surface/90 text-ink';
  return (
    <span role="timer" aria-live="off" className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums backdrop-blur ${tone}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-white animate-twinkle' : soon ? 'bg-[#3b2a0a] animate-twinkle' : 'bg-muted'}`} />
      {text}
    </span>
  );
}
