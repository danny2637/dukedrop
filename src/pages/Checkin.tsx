import { useState } from 'react';
import { Link } from 'react-router-dom';
import { computeStreak, useStore } from '../store/AppStore';
import { dayKey, greeting } from '../lib/time';
import type { Quest } from '../types';
import { PixelScene, SpeechBubble } from '../components/PixelScene';
import { QuestArt } from '../components/QuestArt';
import { CountdownPill } from '../components/CountdownPill';
import { LevelBadge } from '../components/LevelBadge';
import { Icon, Paw } from '../components/Icon';
import { useToast } from '../components/Toast';

const MOODS = [
  { v: 1, emoji: '😞', label: 'Rough' },
  { v: 2, emoji: '😕', label: 'Meh' },
  { v: 3, emoji: '😐', label: 'Okay' },
  { v: 4, emoji: '🙂', label: 'Good' },
  { v: 5, emoji: '😄', label: 'Wonderful' },
];

export default function Checkin() {
  const { state, quests, setCheckin, saveJournal } = useStore();
  const toast = useToast();
  const today = state.checkins[dayKey()];
  const [mood, setMood] = useState(today ?? 3);
  const [editing, setEditing] = useState(!today);
  const [note, setNote] = useState('');
  const streak = computeStreak(state.checkins);
  const current = MOODS[mood - 1];

  const upcoming = quests.filter((q) => q.start > Date.now() && !state.blocked.includes(q.hostId)).sort((a, b) => a.start - b.start);
  const pick = (pred: (q: Quest) => boolean) => upcoming.find(pred) ?? upcoming[0];
  const suggestion =
    (today ?? mood) >= 4
      ? pick((q) => q.tags.some((t) => state.user.interests.includes(t)) && q.level !== 'Chill')
      : pick((q) => q.level === 'Chill');

  return (
    <div>
      <section className="relative z-10 flex items-center gap-3 px-5 pb-3 pt-1">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface shadow-card"><Paw size={30} /></span>
        <div className="flex-1">
          <h1 className="text-xl font-extrabold">Hi, {state.user.firstName} <span aria-hidden>👋</span></h1>
          <p className="text-sm text-muted">{greeting()}</p>
        </div>
        {streak > 0 && (
          <span className="rounded-full bg-gold/15 px-3 py-1.5 text-sm font-extrabold text-gold" aria-label={`${streak} day check-in streak`}>
            🔥 {streak}
          </span>
        )}
      </section>

      <div>
        <PixelScene height={235}>
          <div className="absolute left-1/2 top-[52px] -translate-x-1/2">
            <SpeechBubble className="text-lg leading-snug">How’s your<br />day today?</SpeechBubble>
          </div>
        </PixelScene>
      </div>

      <div className="relative z-10 -mt-2 px-4">
        {editing ? (
          <section className="relative rounded-3xl bg-surface/90 px-5 pb-10 pt-5 shadow-card backdrop-blur" aria-label="Daily check-in">
            <div className="flex items-center gap-3">
              <span className="flex flex-col items-center text-[11px] text-muted"><span aria-hidden className="text-2xl">☹️</span>Not great</span>
              <label htmlFor="mood" className="sr-only">Mood from 1 to 5</label>
              <input id="mood" type="range" min={1} max={5} step={1} value={mood} onChange={(e) => setMood(Number(e.target.value))} className="mood flex-1" aria-valuetext={current.label} />
              <span className="flex flex-col items-center text-[11px] text-muted"><span aria-hidden className="text-2xl">😊</span>Wonderful</span>
            </div>
            <p className="mt-3 text-center text-lg font-extrabold" aria-hidden>{current.emoji} {current.label}</p>
            <button
              className="btn-primary absolute -bottom-6 left-1/2 w-56 -translate-x-1/2 text-lg"
              onClick={() => {
                setCheckin(mood);
                setEditing(false);
                toast(mood >= 4 ? 'Checked in! Streak growing 🔥' : 'Checked in. Thanks for sharing.', '🐾');
              }}
            >
              Check In <Icon name="chevron" size={20} />
            </button>
          </section>
        ) : (
          <Result mood={today ?? mood} streak={streak} suggestion={suggestion} onEdit={() => setEditing(true)} />
        )}
      </div>

      <div className="mt-10 flex items-center justify-center gap-3 text-gold" aria-hidden>
        <span className="h-px w-16 bg-line" /><Icon name="sparkle" size={18} /><span className="h-px w-16 bg-line" />
      </div>

      <form
        className="mx-4 mt-4 flex items-center gap-2 rounded-full border border-line bg-surface/80 p-1.5 pl-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) return;
          saveJournal(note.trim());
          setNote('');
          toast('Saved privately on this device', '🔒');
        }}
      >
        <Icon name="pencil" size={18} className="shrink-0 text-muted" />
        <label htmlFor="journal" className="sr-only">Or tell me what’s on your mind</label>
        <input id="journal" className="min-h-[40px] flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none" placeholder="Or tell me what’s on your mind…" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="flex h-10 w-12 items-center justify-center rounded-full bg-primary/70 text-onprimary disabled:opacity-50" aria-label="Save note" disabled={!note.trim()}>
          <Icon name="send" size={18} />
        </button>
      </form>
      <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-muted"><Icon name="lock" size={13} /> Only you can see this. Answers stay on this device.</p>

      <section className="mx-4 mt-6 rounded-3xl bg-surface/70 p-4" aria-labelledby="sugg">
        <h2 id="sugg" className="section-title">Suggestions for you <span aria-hidden>✨</span></h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <SuggestionTile to="/" icon="☕" label="Take a short break" />
          <SuggestionTile to="/forum" icon="📝" label="Ask the forum" />
          <SuggestionTile to="/crew" icon="🫂" label="Connect with someone" />
        </div>
      </section>
    </div>
  );
}

function SuggestionTile({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to} className="flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface p-2 text-center text-sm font-bold shadow-card transition active:scale-95">
      <span aria-hidden className="text-3xl">{icon}</span>
      {label}
    </Link>
  );
}

function Result({ mood, streak, suggestion, onEdit }: { mood: number; streak: number; suggestion?: Quest; onEdit: () => void }) {
  const m = MOODS[mood - 1];
  return (
    <section className="animate-pop rounded-3xl bg-surface p-5 shadow-card" aria-live="polite">
      {mood >= 4 && (
        <div className="text-center">
          <p className="text-4xl" aria-hidden>🎉🔥</p>
          <h2 className="mt-1 text-xl font-extrabold">{streak}-day streak!</h2>
          <p className="text-sm text-muted">Love that for you. Keep the good energy going with a quest?</p>
        </div>
      )}
      {mood === 3 && (
        <div className="text-center">
          <p className="text-4xl" aria-hidden>🌤️</p>
          <h2 className="mt-1 text-xl font-extrabold">An okay day is a fine day.</h2>
          <p className="text-sm text-muted">Here’s something chill if you want a little lift.</p>
        </div>
      )}
      {mood <= 2 && (
        <div className="text-center">
          <p className="text-4xl" aria-hidden>🫶</p>
          <h2 className="mt-1 text-xl font-extrabold">Rough day?</h2>
          <p className="text-sm text-muted">Here’s a low-key quest, or talk to someone. Either is a good move.</p>
        </div>
      )}

      {suggestion && (
        <Link to={`/quest/${suggestion.id}`} className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-bg p-2.5">
          <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><QuestArt emoji={suggestion.emoji} art={suggestion.art} image={suggestion.image} alt="" className="[&>span]:text-3xl" /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-extrabold">{suggestion.title}</span>
            <span className="mt-1 flex flex-wrap gap-1"><LevelBadge level={suggestion.level} /><CountdownPill start={suggestion.start} durationMin={suggestion.durationMin} compact /></span>
          </span>
          <Icon name="chevron" className="text-muted" />
        </Link>
      )}

      {mood <= 2 && (
        <Link to="/emergency" className="btn mt-3 w-full border border-primary/40 bg-lav/30 text-ink">
          💜 Talk to someone (Counseling Center)
        </Link>
      )}

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-muted">Today: <b className="text-ink">{m.emoji} {m.label}</b></span>
        <button onClick={onEdit} className="min-h-[44px] px-2 font-bold text-primary underline">Change answer</button>
      </div>
    </section>
  );
}
