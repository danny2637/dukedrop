import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { ALL_TAGS, CATEGORIES } from '../data/mock';
import { BANNER_DROP } from '../config';
import { HOUR, greeting, tonightRange, weekendRange } from '../lib/time';
import { classConflict } from '../lib/duke';
import { useNow } from '../lib/useNow';
import type { Drop, Vibe } from '../types';
import { DropCard, DropCardSkeleton, DropRow } from '../components/DropCard';
import { TagChip } from '../components/TagChip';
import { VIBES } from '../components/VibeBadge';
import { Sheet } from '../components/Sheet';
import { Icon } from '../components/Icon';

const TIMES = ['Next hour', 'Tonight', 'This weekend', 'Anytime'] as const;
type TimeFilter = (typeof TIMES)[number];
const SIZES = [
  { id: 'any', label: 'Any size' },
  { id: 'small', label: 'Small (3–5)' },
  { id: 'medium', label: 'Medium (6–10)' },
  { id: 'large', label: 'Big (11+)' },
];
const DURATIONS = [
  { id: 'any', label: 'Any length' },
  { id: 'short', label: 'Under 1 hr' },
  { id: 'mid', label: '1–2 hrs' },
  { id: 'long', label: '2+ hrs' },
];

interface Filters {
  size: string;
  duration: string;
  vibes: Vibe[];
  categories: string[];
  openOnly: boolean;
  fitsSchedule: boolean;
}
const NO_FILTERS: Filters = { size: 'any', duration: 'any', vibes: [], categories: [], openOnly: false, fitsSchedule: false };

function matchesTime(d: Drop, f: TimeFilter, now: number) {
  const end = d.start + d.durationMin * 60_000;
  if (end <= now) return false;
  if (f === 'Anytime') return true;
  if (f === 'Next hour') return d.start <= now + HOUR;
  const r = f === 'Tonight' ? tonightRange(now) : weekendRange(now);
  return d.start >= r.start - 5 * 60_000 && d.start < r.end;
}

export default function Feed() {
  const { account, drops, isJoined, spotsLeft, scheduleBanner, priv } = useStore();
  const now = useNow(30_000);
  const [time, setTime] = useState<TimeFilter>('Anytime');
  const [tags, setTags] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!priv.settings.notifications) return;
    return scheduleBanner(BANNER_DROP);
  }, [scheduleBanner, priv.settings.notifications]);

  const activeCount = (filters.size !== 'any' ? 1 : 0) + (filters.duration !== 'any' ? 1 : 0) + filters.vibes.length + filters.categories.length + (filters.openOnly ? 1 : 0) + (filters.fitsSchedule ? 1 : 0);
  const query = q.trim().toLowerCase().replace(/^#/, '');

  const visible = useMemo(
    () =>
      drops
        .filter((d) => matchesTime(d, time, now))
        .filter((d) => !tags.length || d.tags.some((t) => tags.includes(t)))
        .filter((d) => !query || d.title.toLowerCase().includes(query) || d.place.name.toLowerCase().includes(query) || d.tags.some((t) => t.includes(query)))
        .filter((d) => filters.size === 'any' || (filters.size === 'small' ? d.capacity <= 5 : filters.size === 'medium' ? d.capacity >= 6 && d.capacity <= 10 : d.capacity >= 11))
        .filter((d) => filters.duration === 'any' || (filters.duration === 'short' ? d.durationMin < 60 : filters.duration === 'mid' ? d.durationMin >= 60 && d.durationMin <= 120 : d.durationMin > 120))
        .filter((d) => !filters.vibes.length || filters.vibes.includes(d.vibe))
        .filter((d) => !filters.categories.length || filters.categories.includes(d.category))
        .filter((d) => !filters.openOnly || spotsLeft(d) > 0 || isJoined(d.id))
        .filter((d) => !filters.fitsSchedule || !account || !classConflict(account.classes, d.start, d.start + d.durationMin * 60000))
        .sort((a, b) => a.start - b.start),
    [drops, time, tags, query, filters, now, spotsLeft, isJoined, account],
  );

  const mine = drops.filter((d) => isJoined(d.id) && d.start + d.durationMin * 60_000 > now).sort((a, b) => a.start - b.start);
  const interests = account?.interests ?? [];
  const tagOptions = [...interests, ...ALL_TAGS.filter((t) => !interests.includes(t))];
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <div>
      <section className="flex items-end justify-between gap-3 px-5 pb-3 pt-1">
        <div>
          <h1 className="text-2xl font-extrabold">Hi, {account?.firstName}</h1>
          <p className="text-muted">{greeting(now)} Here’s what’s dropping.</p>
        </div>
        <Link to="/host" className="btn-primary shrink-0 !px-4 text-sm"><Icon name="plus" size={18} /> Host</Link>
      </section>

      {mine.length > 0 && (
        <section aria-labelledby="my-drops" className="mb-4">
          <h2 id="my-drops" className="section-title px-5 pb-2">Your drops</h2>
          <ul className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
            {mine.map((d) => <li key={d.id} className="w-72 shrink-0"><DropRow drop={d} /></li>)}
          </ul>
        </section>
      )}

      <div className="sticky top-[58px] z-20 space-y-2 bg-bg/90 pb-2 pt-1 backdrop-blur">
        <div className="flex gap-2 px-5">
          <div className="relative flex-1">
            <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <label htmlFor="drop-search" className="sr-only">Search drops</label>
            <input id="drop-search" type="search" className="input !rounded-full pl-11" placeholder="Search drops, places, #tags" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <button onClick={() => setOpen(true)} className="icon-btn relative !h-11 !w-11 !rounded-full" aria-label={`Filters${activeCount ? `, ${activeCount} on` : ''}`}>
            <Icon name="filter" size={20} />
            {activeCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-extrabold text-onprimary">{activeCount}</span>}
          </button>
        </div>
        <div role="tablist" aria-label="When" className="mx-5 grid grid-cols-4 gap-1 rounded-2xl bg-surface2 p-1">
          {TIMES.map((t) => (
            <button key={t} role="tab" aria-selected={time === t} onClick={() => setTime(t)} className={`min-h-[44px] rounded-xl px-1 text-[13px] font-extrabold leading-tight transition ${time === t ? 'bg-surface text-ink shadow-card' : 'text-muted'}`}>{t}</button>
          ))}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-1" aria-label="Filter by hashtag">
          <TagChip tag="all" label="All" selected={tags.length === 0} onClick={() => setTags([])} />
          {tagOptions.map((t) => <TagChip key={t} tag={t} selected={tags.includes(t)} onClick={() => setTags((s) => toggle(s, t))} />)}
        </div>
      </div>

      <section aria-label="Drops" className="space-y-4 px-5 pt-3">
        {loading ? (
          <><DropCardSkeleton /><DropCardSkeleton /></>
        ) : visible.length ? (
          visible.map((d) => <DropCard key={d.id} drop={d} />)
        ) : (
          <div className="card flex flex-col items-center px-6 py-10 text-center">
            <Icon name="compass" size={40} className="text-muted" />
            <h3 className="mt-3 text-lg font-extrabold">Nothing matches… yet</h3>
            <p className="mt-1 text-sm text-muted">Try a different time, clear some filters, or host your own.</p>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost" onClick={() => { setTags([]); setTime('Anytime'); setFilters(NO_FILTERS); setQ(''); }}>Clear filters</button>
              <Link to="/host" className="btn-primary">Host one</Link>
            </div>
          </div>
        )}
      </section>

      <Sheet open={open} onClose={() => setOpen(false)} title="Filters">
        <div className="space-y-5">
          <FilterGroup label="Group size">
            {SIZES.map((s) => <Pill key={s.id} on={filters.size === s.id} onClick={() => setFilters({ ...filters, size: s.id })}>{s.label}</Pill>)}
          </FilterGroup>
          <FilterGroup label="Duration">
            {DURATIONS.map((s) => <Pill key={s.id} on={filters.duration === s.id} onClick={() => setFilters({ ...filters, duration: s.id })}>{s.label}</Pill>)}
          </FilterGroup>
          <FilterGroup label="Vibe">
            {VIBES.map((v) => <Pill key={v} on={filters.vibes.includes(v)} onClick={() => setFilters({ ...filters, vibes: toggle(filters.vibes, v) })}>{v}</Pill>)}
          </FilterGroup>
          <FilterGroup label="Activity type">
            {CATEGORIES.map((c) => <Pill key={c} on={filters.categories.includes(c)} onClick={() => setFilters({ ...filters, categories: toggle(filters.categories, c) })}>{c}</Pill>)}
          </FilterGroup>
          <FilterGroup label="More">
            <Pill on={filters.openOnly} onClick={() => setFilters({ ...filters, openOnly: !filters.openOnly })}>Has open spots</Pill>
            <Pill on={filters.fitsSchedule} onClick={() => setFilters({ ...filters, fitsSchedule: !filters.fitsSchedule })}>Fits my class schedule</Pill>
          </FilterGroup>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button className="btn-ghost" onClick={() => setFilters(NO_FILTERS)}>Reset</button>
            <button className="btn-primary" onClick={() => setOpen(false)}>Show {visible.length} drops</button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[40px] rounded-full px-4 text-sm font-bold transition ${on ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>
      {children}
    </button>
  );
}
