import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { uid, useStore } from '../store/AppStore';
import { ALL_TAGS, CATEGORIES, HOST_RULES, PLACES } from '../data/mock';
import { HOUR, MIN, formatStart } from '../lib/time';
import { classConflict, fmtClock } from '../lib/duke';
import { fileToDataUrl } from '../lib/image';
import type { Drop, Place, Vibe } from '../types';
import { PageHeader } from '../components/PageHeader';
import { TagChip } from '../components/TagChip';
import { TagAdder } from '../components/TagAdder';
import { checkText, flagMessage } from '../lib/moderation';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { VIBES } from '../components/VibeBadge';
import { MapView } from '../components/MapView';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

function toLocalInput(t: number) {
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}

export default function Host() {
  const { priv } = useStore();
  if (priv.host.reportCount >= 3) {
    return (
      <div>
        <PageHeader title="Host a drop" back />
        <div className="card mx-5 p-6 text-center">
          <Icon name="lock" size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-xl font-extrabold">Posting paused while we review</h2>
          <p className="mt-2 text-muted">Your account received {priv.host.reportCount} reports. Our team is taking a look. You can still join drops in the meantime.</p>
          <Link to="/" className="btn-primary mt-5">Back to drops</Link>
        </div>
      </div>
    );
  }
  return priv.host.onboarded ? <CreateDrop /> : <HostQuestionnaire />;
}

const BEFORE = ['Yes, a few times', 'Once or twice', 'Never, first time!'];

function HostQuestionnaire() {
  const { finishHostOnboarding } = useStore();
  const [before, setBefore] = useState('');
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState('');
  const [welcome, setWelcome] = useState('');
  const [publicPlace, setPublicPlace] = useState(false);
  const [agree, setAgree] = useState(false);
  const filled = (s: string) => s.trim().length >= 3;
  const flag = checkText(what, where, welcome);
  const ok = before && filled(what) && filled(where) && filled(welcome) && publicPlace && agree && !flag;
  return (
    <div>
      <PageHeader title="Become a host" sub="A few quick questions first" back />
      <form className="space-y-4 px-5" onSubmit={(e) => { e.preventDefault(); if (ok) finishHostOnboarding(); }}>
        <div className="card p-4">
          <ChoiceGroup<string> legend="Have you organized a hangout before?" columns={1} value={before} onChange={setBefore} options={BEFORE.map((b) => ({ value: b, label: b }))} />
        </div>
        <TextQ id="hq-what" label="What’s the hangout going to be?" hint="e.g. Weekly pickup soccer on Godwin Field, all levels welcome" value={what} onChange={setWhat} long />
        <TextQ id="hq-where" label="Where do you usually like to meet up?" hint="e.g. The Quad, Festival, downtown" value={where} onChange={setWhere} />
        <TextQ id="hq-welcome" label="How will you make new people feel welcome?" hint="e.g. Quick intros at the start, I’ll wear a purple hat" value={welcome} onChange={setWelcome} long />
        <label className="card flex min-h-[56px] items-center gap-3 p-4">
          <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={publicPlace} onChange={(e) => setPublicPlace(e.target.checked)} />
          <span className="font-bold">I’ll meet in public places for first meetups</span>
        </label>
        <section className="card p-4">
          <h2 className="font-extrabold">Host safety rules</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{HOST_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <label className="mt-3 flex min-h-[44px] items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--primary))]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span className="font-bold">I agree to the safety rules</span>
          </label>
        </section>
        {flag && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{flagMessage(flag)}</p>}
        <button className="btn-primary w-full" disabled={!ok}>Start hosting</button>
      </form>
    </div>
  );
}

function TextQ({ id, label, hint, value, onChange, long }: { id: string; label: string; hint: string; value: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <div className="card p-4">
      <label htmlFor={id} className="label">{label}</label>
      {long ? <textarea id={id} className="input min-h-[84px]" placeholder={hint} value={value} onChange={(e) => onChange(e.target.value)} /> : <input id={id} className="input" placeholder={hint} value={value} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

function CreateDrop() {
  const { addDrop, account, me, drops, isJoined, state } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({
    title: '',
    description: '',
    category: 'Food',
    vibe: 'Relaxing' as Vibe,
    tags: [] as string[],
    image: undefined as string | undefined,
    start: toLocalInput(Date.now() + 2 * HOUR),
    duration: 60,
    size: 5,
    coHosts: [] as string[],
  });
  const [place, setPlace] = useState<Place>(PLACES[0]);
  const [placeName, setPlaceName] = useState(PLACES[0].name);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const startMs = new Date(f.start).getTime();
  const endMs = startMs + f.duration * MIN;
  const classHit = account && !Number.isNaN(startMs) ? classConflict(account.classes, startMs, endMs) : undefined;
  const dropHit = Number.isNaN(startMs) ? undefined : drops.find((d) => isJoined(d.id) && d.start < endMs && d.start + d.durationMin * MIN > startMs);
  const sizeError = f.size < 3 ? 'Drops need at least 3 people.' : '';

  // Co-host options: other accounts on this device first, then other students.
  const coHostOptions = useMemo(() => {
    const local = Object.values(state.accounts).filter((a) => a.id !== me).map((a) => a.id);
    return [...local, 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'];
  }, [state.accounts, me]);

  const lookup = async () => {
    if (!search.trim()) return;
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&viewbox=-79.0,38.52,-78.78,38.38&bounded=1&q=${encodeURIComponent(search)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data: { display_name: string; lat: string; lon: string; name?: string }[] = await res.json();
      setResults(data.map((r) => ({ name: r.name || r.display_name.split(',')[0], address: r.display_name, lat: Number(r.lat), lng: Number(r.lon) })));
      if (!data.length) toast('No matches near Harrisonburg. Tap the map instead.');
    } catch {
      toast('Search is unavailable. Tap the map to drop a pin.');
    } finally {
      setSearching(false);
    }
  };

  const pickPlace = (p: Place) => {
    setPlace(p);
    setPlaceName(p.name);
    setResults([]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return setError('Give your drop a title.');
    if (!placeName.trim()) return setError('Name the meeting spot.');
    if (sizeError) return setError(sizeError);
    if (Number.isNaN(startMs) || startMs < Date.now() - 5 * MIN) return setError('Pick a start time in the future.');
    const flag = checkText(f.title, f.description, placeName, f.tags.join(' '));
    if (flag) return setError(flagMessage(flag));
    const drop: Drop = {
      id: uid('d'),
      title: f.title.trim(),
      description: f.description.trim() || 'Details coming soon.',
      category: f.category,
      hostId: me,
      coHostIds: f.coHosts,
      place: { ...place, name: placeName.trim() },
      start: startMs,
      durationMin: f.duration,
      capacity: f.size,
      memberIds: [],
      vibe: f.vibe,
      tags: f.tags.length ? f.tags : ['meetpeople'],
      image: f.image,
      createdAt: Date.now(),
    };
    addDrop(drop);
    toast('Your drop is live!');
    nav(`/drop/${drop.id}`, { replace: true });
  };

  return (
    <div>
      <PageHeader title="Host a drop" sub="It shows up in the feed right away" back />
      <form className="space-y-5 px-5" onSubmit={submit} noValidate>
        <Field id="title" label="Title">
          <input id="title" className="input" maxLength={60} placeholder="e.g. Sunset coffee at the Arboretum" value={f.title} onChange={(e) => set('title', e.target.value)} />
        </Field>
        <Field id="desc" label="What’s the plan?">
          <textarea id="desc" className="input min-h-[90px]" placeholder="What are you doing? What should people bring?" value={f.description} onChange={(e) => set('description', e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="cat" label="Activity type">
            <select id="cat" className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <div>
            <span className="label">Cover photo</span>
            <label className="input flex cursor-pointer items-center gap-2 text-muted">
              {f.image ? <img src={f.image} alt="Cover preview" className="h-7 w-7 rounded object-cover" /> : <Icon name="image" size={18} />}
              <span className="truncate text-sm">{f.image ? 'Change' : 'Optional'}</span>
              <input type="file" accept="image/*" className="sr-only" aria-label="Upload cover photo" onChange={async (e) => { const file = e.target.files?.[0]; if (file) set('image', await fileToDataUrl(file, 900)); }} />
            </label>
          </div>
        </div>

        <ChoiceGroup legend="Vibe" value={f.vibe} onChange={(v: Vibe) => set('vibe', v)} options={VIBES.map((v) => ({ value: v, label: v }))} />

        <section className="space-y-2" aria-labelledby="loc-label">
          <span id="loc-label" className="label">Location</span>
          <div className="flex gap-2">
            <label htmlFor="loc-search" className="sr-only">Search for a place</label>
            <input id="loc-search" className="input" placeholder="Search a place or address" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); lookup(); } }} />
            <button type="button" className="btn-ghost shrink-0 !px-4" onClick={lookup} disabled={searching}>{searching ? '…' : 'Find'}</button>
          </div>
          {results.length > 0 && (
            <ul className="card divide-y divide-line">
              {results.map((r, i) => <li key={i}><button type="button" className="w-full p-3 text-left text-sm" onClick={() => pickPlace(r)}><b>{r.name}</b><span className="block truncate text-muted">{r.address}</span></button></li>)}
            </ul>
          )}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {PLACES.slice(0, 14).map((p) => <button type="button" key={p.name} onClick={() => pickPlace(p)} className={`min-h-[36px] shrink-0 rounded-full px-3 text-xs font-bold ${place.name === p.name ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>{p.name}</button>)}
          </div>
          <MapView lat={place.lat} lng={place.lng} label={placeName || 'your drop'} height={200} onPick={(lat, lng) => setPlace({ name: placeName || 'Dropped pin', lat, lng })} />
          <p className="text-xs text-muted">Tap the map to drop the pin exactly where you’ll meet.</p>
          <label htmlFor="placeName" className="label">Meeting spot name</label>
          <input id="placeName" className="input" placeholder="e.g. Benches outside D-Hall" value={placeName} onChange={(e) => setPlaceName(e.target.value)} />
        </section>

        <div className="grid grid-cols-2 gap-3">
          <Field id="start" label="Start time">
            <input id="start" type="datetime-local" className="input" value={f.start} onChange={(e) => set('start', e.target.value)} />
          </Field>
          <Field id="dur" label="Duration">
            <select id="dur" className="input" value={f.duration} onChange={(e) => set('duration', Number(e.target.value))}>
              {[30, 45, 60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{m < 60 ? `${m} min` : `${m / 60} hr`}</option>)}
            </select>
          </Field>
        </div>
        {!Number.isNaN(startMs) && <p className="-mt-3 text-xs text-muted">Ends {formatStart(endMs)}</p>}
        {classHit && <p role="alert" className="rounded-xl bg-gold/15 p-3 text-sm font-bold text-[#8A5A12] dark:text-gold">This overlaps your {classHit.code} class ({fmtClock(classHit.start)}–{fmtClock(classHit.end)}). Try another time?</p>}
        {dropHit && <p role="alert" className="rounded-xl bg-gold/15 p-3 text-sm font-bold text-[#8A5A12] dark:text-gold">This overlaps “{dropHit.title}”, which you’re already going to.</p>}

        <Field id="size" label="Group size (min 3, including you)">
          <div className="flex items-center gap-3">
            <button type="button" className="icon-btn" aria-label="Fewer people" onClick={() => set('size', Math.max(1, f.size - 1))}>−</button>
            <input id="size" type="number" min={3} max={50} inputMode="numeric" className="input text-center font-extrabold" value={f.size} onChange={(e) => set('size', Number(e.target.value) || 0)} aria-invalid={!!sizeError} />
            <button type="button" className="icon-btn" aria-label="More people" onClick={() => set('size', Math.min(50, f.size + 1))}>+</button>
          </div>
          {sizeError && <p role="alert" className="mt-1 text-sm font-bold text-danger">{sizeError}</p>}
        </Field>

        <div>
          <span className="label">Co-hosts (up to 2)</span>
          <CoHostPicker options={coHostOptions} value={f.coHosts} onChange={(v) => set('coHosts', v)} />
        </div>

        <div>
          <span className="label">Hashtags (up to 6)</span>
          <div className="mb-3"><TagAdder id="host-tag" label="Make your own" onAdd={(t) => { if (!f.tags.includes(t)) set('tags', [...f.tags, t].slice(0, 6)); }} /></div>
          <div className="flex flex-wrap gap-2">{[...f.tags.filter((t) => !ALL_TAGS.includes(t)), ...ALL_TAGS].map((t) => <TagChip key={t} tag={t} selected={f.tags.includes(t)} onClick={() => set('tags', f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t].slice(0, 6))} />)}</div>
        </div>

        {error && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        <button className="btn-primary w-full text-lg">Post drop</button>
        <p className="text-center text-xs text-muted">Reminder: post an update photo within 30 minutes of the start.</p>
      </form>
    </div>
  );
}

function CoHostPicker({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const { personById } = useStore();
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {options.map((id) => {
        const on = value.includes(id);
        const p = personById(id);
        if (!p) return null;
        return (
          <button type="button" key={id} aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== id) : [...value, id].slice(-2))} className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-bold ${on ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>
            <Avatar id={id} size={32} ring={false} link={false} />
            {p.name.split(' ')[0]}
          </button>
        );
      })}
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
