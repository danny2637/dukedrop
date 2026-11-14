import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { INTEREST_TAGS } from '../data/mock';
import { HOUR, greeting, tonightRange, weekendRange } from '../lib/time';
import { useNow } from '../lib/useNow';
import { QuestCard, QuestCardSkeleton } from '../components/QuestCard';
import { TagChip } from '../components/TagChip';
import { CountdownPill } from '../components/CountdownPill';
import { QuestArt } from '../components/QuestArt';
import { Sheet } from '../components/Sheet';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';
import type { Quest } from '../types';

const TIMES = ['Next hour', 'Tonight', 'This weekend', 'Anytime'] as const;
type TimeFilter = (typeof TIMES)[number];

function matchesTime(q: Quest, f: TimeFilter, now: number) {
  const end = q.start + q.durationMin * 60_000;
  if (end <= now) return false;
  if (f === 'Anytime') return true;
  if (f === 'Next hour') return q.start <= now + HOUR;
  const r = f === 'Tonight' ? tonightRange(now) : weekendRange(now);
  return q.start >= r.start - 5 * 60_000 && q.start < r.end;
}

export default function Feed() {
  const { state, quests, scheduleDrop, isJoined } = useStore();
  const now = useNow(30_000);
  const [time, setTime] = useState<TimeFilter>('Anytime');
  const [tags, setTags] = useState<string[]>(state.user.interests);
  const [loading, setLoading] = useState(true);
  const [suggestOpen, setSuggestOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!state.settings.notifications) return;
    return scheduleDrop();
  }, [scheduleDrop, state.settings.notifications]);

  const visible = useMemo(
    () =>
      quests
        .filter((q) => !state.blocked.includes(q.hostId))
        .filter((q) => matchesTime(q, time, now))
        .filter((q) => tags.length === 0 || q.tags.some((t) => tags.includes(t)))
        .sort((a, b) => a.start - b.start),
    [quests, time, tags, now, state.blocked],
  );

  const mine = quests.filter((q) => isJoined(q.id) && q.start + q.durationMin * 60_000 > now).sort((a, b) => a.start - b.start);
  const tagOptions = [...state.user.interests, ...INTEREST_TAGS.filter((t) => !state.user.interests.includes(t))];

  return (
    <div>
      <section className="flex items-end justify-between gap-3 px-5 pb-4 pt-1">
        <div>
          <h1 className="text-2xl font-extrabold">Hi, {state.user.firstName} <span aria-hidden>👋</span></h1>
          <p className="text-muted">{greeting(now)} Here’s what’s happening.</p>
        </div>
        <Link to="/host" className="btn-ghost !min-h-[44px] shrink-0 !px-4 text-sm">
          <Icon name="crown" size={18} /> Host
        </Link>
      </section>

      {mine.length > 0 && (
        <section aria-labelledby="my-quests" className="mb-5">
          <h2 id="my-quests" className="section-title px-5 pb-2">My quests</h2>
          <ul className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
            {mine.map((q) => (
              <li key={q.id} className="shrink-0">
                <Link to={`/quest/${q.id}`} className="card flex w-64 items-center gap-3 p-2.5">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <QuestArt emoji={q.emoji} art={q.art} image={q.image} alt="" className="[&>span]:text-3xl" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-extrabold">{q.title}</span>
                    <CountdownPill start={q.start} durationMin={q.durationMin} compact />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sticky top-[60px] z-20 bg-bg/90 pb-2 backdrop-blur">
        <div role="tablist" aria-label="When" className="mx-5 grid grid-cols-4 gap-1 rounded-2xl bg-surface2 p-1">
          {TIMES.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={time === t}
              onClick={() => setTime(t)}
              className={`min-h-[44px] rounded-xl px-1 text-[13px] font-extrabold leading-tight transition ${time === t ? 'bg-surface text-ink shadow-card' : 'text-muted'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-5 py-1" aria-label="Filter by tag">
          <TagChip tag="all" label="All" selected={tags.length === 0} onClick={() => setTags([])} />
          {tagOptions.map((t) => (
            <TagChip key={t} tag={t} selected={tags.includes(t)} onClick={() => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))} />
          ))}
        </div>
      </div>

      <section aria-label="Quests" className="space-y-4 px-5 pt-3">
        {loading ? (
          <>
            <QuestCardSkeleton />
            <QuestCardSkeleton />
          </>
        ) : visible.length ? (
          visible.map((q) => <QuestCard key={q.id} quest={q} />)
        ) : (
          <div className="card flex flex-col items-center px-6 py-10 text-center">
            <span aria-hidden className="text-5xl">🐶💤</span>
            <h3 className="mt-3 text-lg font-extrabold">No quests match… yet</h3>
            <p className="mt-1 text-sm text-muted">Try a different time or clear your tags. Or suggest something!</p>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost" onClick={() => { setTags([]); setTime('Anytime'); }}>Clear filters</button>
              <button className="btn-primary" onClick={() => setSuggestOpen(true)}>Suggest one</button>
            </div>
          </div>
        )}
      </section>

      <button
        onClick={() => setSuggestOpen(true)}
        className="btn-primary fixed bottom-28 right-[max(1.25rem,calc(50vw-215px+1.25rem))] z-30 !min-h-[52px] shadow-xl"
      >
        <Icon name="sparkle" size={18} /> Suggest a quest
      </button>

      <SuggestSheet open={suggestOpen} onClose={() => setSuggestOpen(false)} />
    </div>
  );
}

function SuggestSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, addSuggestion } = useStore();
  const toast = useToast();
  const [idea, setIdea] = useState('');
  const [when, setWhen] = useState('This weekend');
  return (
    <Sheet open={open} onClose={onClose} title="Suggest a quest">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!idea.trim()) return;
          addSuggestion(idea.trim(), when);
          setIdea('');
          toast('Suggestion sent. Hosts will see it!', '💡');
        }}
      >
        <div>
          <label htmlFor="idea" className="label">What should someone host?</label>
          <textarea id="idea" className="input min-h-[90px]" placeholder="e.g. Pumpkin painting on the Quad" value={idea} onChange={(e) => setIdea(e.target.value)} />
        </div>
        <div>
          <label htmlFor="when" className="label">When?</label>
          <select id="when" className="input" value={when} onChange={(e) => setWhen(e.target.value)}>
            {['Tonight', 'This weekend', 'Weekday evenings', 'Anytime'].map((w) => <option key={w}>{w}</option>)}
          </select>
        </div>
        <button className="btn-primary w-full" disabled={!idea.trim()}>Send suggestion</button>
      </form>
      {state.suggestions.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 font-extrabold">Your suggestions</h3>
          <ul className="space-y-2">
            {state.suggestions.map((s) => (
              <li key={s.id} className="card flex items-center justify-between gap-2 p-3 text-sm">
                <span className="font-bold">{s.idea}</span>
                <span className="shrink-0 text-muted">{s.when}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
}
