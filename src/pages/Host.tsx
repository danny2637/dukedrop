import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { HOST_RULES, INTEREST_TAGS } from '../data/mock';
import { HOUR } from '../lib/time';
import { fileToDataUrl } from '../lib/image';
import type { Level, Quest, QuestKind } from '../types';
import { PageHeader } from '../components/PageHeader';
import { TagChip } from '../components/TagChip';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

const EMOJIS = ['✨', '🍕', '🌲', '🏀', '📚', '🎨', '🎲', '🎸', '☕', '🧺'];
const ARTS: [string, string][] = [['#CDB4DB', '#8E5BAA'], ['#F6C38B', '#E07A5F'], ['#B5E48C', '#52796F'], ['#90E0EF', '#0077B6']];

/** Local datetime string for <input type="datetime-local">. */
function toLocalInput(t: number) {
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}

export default function Host() {
  const { state } = useStore();
  const paused = state.host.reportCount >= 3;
  if (paused) {
    return (
      <div>
        <PageHeader title="Host a quest" back />
        <div className="card mx-5 p-6 text-center">
          <p className="text-5xl" aria-hidden>⏸️</p>
          <h2 className="mt-3 text-xl font-extrabold">Posting paused while we review</h2>
          <p className="mt-2 text-muted">Your account received {state.host.reportCount} reports. Our team is taking a look. You can still join quests in the meantime.</p>
          <Link to="/" className="btn-primary mt-5">Back to quests</Link>
        </div>
      </div>
    );
  }
  return state.host.onboarded ? <CreateQuest /> : <HostQuestionnaire />;
}

function HostQuestionnaire() {
  const { finishHostOnboarding } = useStore();
  const [why, setWhy] = useState('');
  const [before, setBefore] = useState('');
  const [publicPlace, setPublicPlace] = useState(false);
  const [agree, setAgree] = useState(false);
  const ok = why && before && publicPlace && agree;
  return (
    <div>
      <PageHeader title="Become a host" sub="A few quick questions first" back />
      <form
        className="space-y-5 px-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) finishHostOnboarding();
        }}
      >
        <div role="radiogroup" aria-labelledby="q-why" className="card p-4">
          <p id="q-why" className="mb-2 font-extrabold">Why do you want to host?</p>
          {['Meet new people', 'Share something I love', 'Help others feel less alone', 'I run a club / org'].map((o) => (
            <label key={o} className="flex min-h-[44px] w-full items-center gap-3">
              <input type="radio" name="why" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={why === o} onChange={() => setWhy(o)} />
              {o}
            </label>
          ))}
        </div>
        <div role="radiogroup" aria-labelledby="q-before" className="card p-4">
          <p id="q-before" className="mb-2 font-extrabold">Have you organized a hangout before?</p>
          {['Yes, a few times', 'Once or twice', 'Never, first time!'].map((o) => (
            <label key={o} className="flex min-h-[44px] w-full items-center gap-3">
              <input type="radio" name="before" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={before === o} onChange={() => setBefore(o)} />
              {o}
            </label>
          ))}
        </div>
        <label className="card flex min-h-[56px] items-center gap-3 p-4">
          <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={publicPlace} onChange={(e) => setPublicPlace(e.target.checked)} />
          <span className="font-bold">I’ll meet in public places for first meetups</span>
        </label>
        <section className="card p-4">
          <h2 className="font-extrabold">🛡️ Host safety rules</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {HOST_RULES.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <label className="mt-3 flex min-h-[44px] items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span className="font-bold">I agree to the safety rules</span>
          </label>
        </section>
        <button className="btn-primary w-full" disabled={!ok}>Start hosting</button>
      </form>
    </div>
  );
}

function CreateQuest() {
  const { addQuest } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({
    title: '',
    description: '',
    location: '',
    start: toLocalInput(Date.now() + 2 * HOUR),
    duration: 60,
    size: 4,
    level: 'Chill' as Level,
    kind: (params.get('type') === 'crew' ? 'Crew' : 'Open') as QuestKind,
    tags: [] as string[],
    emoji: '✨',
    image: undefined as string | undefined,
  });
  const [error, setError] = useState('');
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const minSize = f.kind === 'Open' ? 3 : 2;
  const sizeError = f.size < minSize ? `${f.kind} quests need at least ${minSize} people.` : '';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.location.trim()) return setError('Add a title and location.');
    if (sizeError) return setError(sizeError);
    const start = new Date(f.start).getTime();
    if (Number.isNaN(start) || start < Date.now() - 5 * 60_000) return setError('Pick a start time in the future.');
    const q: Quest = {
      id: `c-${Date.now().toString(36)}`,
      title: f.title.trim(),
      description: f.description.trim() || 'No description yet.',
      emoji: f.emoji,
      art: ARTS[Math.floor(Math.random() * ARTS.length)],
      image: f.image,
      hostId: 'me',
      location: f.location.trim(),
      start,
      durationMin: f.duration,
      capacity: f.size,
      memberIds: [],
      level: f.level,
      kind: f.kind,
      tags: f.tags.length ? f.tags : ['meet-people'],
      custom: true,
    };
    addQuest(q);
    toast('Your quest is live!', '🚀');
    nav(`/quest/${q.id}`, { replace: true });
  };

  return (
    <div>
      <PageHeader title={f.kind === 'Crew' ? 'Start a Crew quest' : 'Host a quest'} sub="It shows up in the feed right away" back />
      <form className="space-y-4 px-5" onSubmit={submit} noValidate>
        <ChoiceGroup
          legend="Quest type"
          hideLegend
          columns={2}
          value={f.kind}
          onChange={(k: QuestKind) => set('kind', k)}
          options={[{ value: 'Open', label: '🌐 Open' }, { value: 'Crew', label: '🔒 Crew only' }]}
        />
        <p className="-mt-2 text-xs text-muted">{f.kind === 'Open' ? 'Anyone at JMU can join. Minimum 3 people.' : 'Only people in your Crew see this.'}</p>

        <Field id="title" label="Title">
          <input id="title" className="input" maxLength={60} placeholder="e.g. Sunrise coffee at Carrier" value={f.title} onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field id="desc" label="Description">
          <textarea id="desc" className="input min-h-[90px]" placeholder="What’s the plan? What should people bring?" value={f.description} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <div>
          <span className="label">Cover</span>
          <div className="flex items-center gap-3">
            <label className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface2 text-muted">
              {f.image ? <img src={f.image} alt="Quest cover preview" className="h-full w-full object-cover" /> : <Icon name="image" />}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Upload cover image"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) set('image', await fileToDataUrl(file, 900));
                }}
              />
            </label>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto" aria-label="Or pick an emoji">
              {EMOJIS.map((em) => (
                <button type="button" key={em} aria-pressed={f.emoji === em && !f.image} onClick={() => setF((s) => ({ ...s, emoji: em, image: undefined }))} className={`h-11 w-11 shrink-0 rounded-xl text-xl ${f.emoji === em && !f.image ? 'bg-primary/20 ring-2 ring-primary' : 'bg-surface'}`}>
                  {em}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Field id="loc" label="Location">
          <input id="loc" className="input" placeholder="e.g. Festival lawn" value={f.location} onChange={(e) => set('location', e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="start" label="Start time">
            <input id="start" type="datetime-local" className="input" value={f.start} onChange={(e) => set('start', e.target.value)} />
          </Field>
          <Field id="dur" label="Duration">
            <select id="dur" className="input" value={f.duration} onChange={(e) => set('duration', Number(e.target.value))}>
              {[30, 45, 60, 90, 120, 180].map((m) => <option key={m} value={m}>{m < 60 ? `${m} min` : `${m / 60} hr`}</option>)}
            </select>
          </Field>
        </div>
        <Field id="size" label={`Group size (min ${minSize})`}>
          <div className="flex items-center gap-3">
            <button type="button" className="icon-btn" aria-label="Fewer people" onClick={() => set('size', Math.max(1, f.size - 1))}>−</button>
            <input id="size" type="number" min={minSize} max={50} inputMode="numeric" className="input text-center font-extrabold" value={f.size} onChange={(e) => set('size', Number(e.target.value) || 0)} aria-invalid={!!sizeError} aria-describedby="size-err" />
            <button type="button" className="icon-btn" aria-label="More people" onClick={() => set('size', Math.min(50, f.size + 1))}>+</button>
          </div>
          {sizeError && <p id="size-err" role="alert" className="mt-1 text-sm font-bold text-danger">{sizeError}</p>}
        </Field>

        <ChoiceGroup
          legend="Level"
          value={f.level}
          onChange={(l: Level) => set('level', l)}
          options={(['Chill', 'Social', 'Bold'] as Level[]).map((l) => ({ value: l, label: l }))}
        />
        <div>
          <span className="label">Tags</span>
          <div className="flex flex-wrap gap-2">
            {INTEREST_TAGS.map((t) => (
              <TagChip key={t} tag={t} selected={f.tags.includes(t)} onClick={() => set('tags', f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t])} />
            ))}
          </div>
        </div>

        {error && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        <button className="btn-primary w-full text-lg">Post quest 🚀</button>
        <p className="text-center text-xs text-muted">Reminder: upload an update photo within 30 minutes of the start.</p>
      </form>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
    </div>
  );
}
