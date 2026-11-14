import { Link } from 'react-router-dom';
import type { Drop } from '../types';
import { formatStart } from '../lib/time';
import { classConflict } from '../lib/duke';
import { useStore } from '../store/AppStore';
import { useToast } from './Toast';
import { DropCover } from './DropCover';
import { VibeBadge } from './VibeBadge';
import { CountdownPill } from './CountdownPill';
import { Icon } from './Icon';

export const durationLabel = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m} min`);

export function DropCard({ drop }: { drop: Drop }) {
  const { isJoined, spotsLeft, join, personById, account, me } = useStore();
  const toast = useToast();
  const host = personById(drop.hostId);
  const joined = isJoined(drop.id);
  const left = spotsLeft(drop);
  const full = left === 0 && !joined;
  const conflict = account ? classConflict(account.classes, drop.start, drop.start + drop.durationMin * 60000) : undefined;
  const coHosts = drop.coHostIds.map((id) => personById(id)?.name.split(' ')[0]).filter(Boolean);

  return (
    <article className="card overflow-hidden">
      <Link to={`/drop/${drop.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Open ${drop.title}`}>
        <div className="relative h-32">
          <DropCover category={drop.category} image={drop.image} alt={`Cover for ${drop.title}`} />
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-extrabold text-[#3E2E46]">{drop.category}</div>
          <div className="absolute bottom-3 left-3"><CountdownPill start={drop.start} durationMin={drop.durationMin} /></div>
          <div className="absolute bottom-3 right-3"><VibeBadge vibe={drop.vibe} /></div>
        </div>
        <div className="px-4 pt-3">
          <h3 className="text-lg font-extrabold leading-snug">{drop.title}</h3>
          <p className="mt-0.5 text-sm text-muted">
            by <span className="font-bold text-ink">{drop.hostId === me ? 'you' : host?.name}</span>
            {host?.verified && <span className="ml-1 rounded bg-[#5B8DEF]/15 px-1 text-[10px] font-extrabold text-[#3F6FD8]">JMU verified</span>}
            {coHosts.length > 0 && <> with <span className="font-bold text-ink">{coHosts.join(', ')}</span></>}
          </p>
          <div className="mt-2 grid gap-1 text-sm text-muted">
            <span className="flex items-center gap-1.5"><Icon name="pin" size={16} />{drop.place.name}</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" size={16} />{formatStart(drop.start)} · {durationLabel(drop.durationMin)}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-2 text-xs font-bold text-primary">{drop.tags.slice(0, 4).map((t) => <span key={t}>#{t}</span>)}</div>
          {conflict && <p className="mt-2 rounded-xl bg-gold/15 px-3 py-1.5 text-xs font-bold text-[#8A5A12] dark:text-gold">Overlaps your {conflict.code} class</p>}
        </div>
      </Link>
      <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
        <span className={`text-sm font-extrabold ${full ? 'text-danger' : left <= 2 ? 'text-gold' : 'text-ink'}`}>
          <Icon name="users" size={16} className="-mt-0.5 mr-1 inline" />
          {full ? 'Full' : `${left} ${left === 1 ? 'spot' : 'spots'} left`}
        </span>
        {joined ? (
          <Link to={`/drop/${drop.id}`} className="btn border border-good/40 bg-good/10 text-good"><Icon name="check" size={18} /> {drop.hostId === me ? 'Hosting' : 'Joined'}</Link>
        ) : (
          <button className="btn-primary" disabled={full} aria-label={full ? `${drop.title} is full` : `Join ${drop.title}`} onClick={() => { join(drop.id); toast(`You joined ${drop.title}`); }}>
            {full ? 'Full' : 'Join'}
          </button>
        )}
      </div>
    </article>
  );
}

export function DropCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden>
      <div className="skeleton h-32 !rounded-none" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-4 w-1/2" />
      </div>
    </div>
  );
}

/** Compact row used in chats and lists. */
export function DropRow({ drop }: { drop: Drop }) {
  return (
    <Link to={`/drop/${drop.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2.5">
      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"><DropCover category={drop.category} image={drop.image} alt="" iconSize={26} /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-extrabold">{drop.title}</span>
        <span className="block truncate text-xs text-muted">{drop.place.name} · {formatStart(drop.start)}</span>
        <span className="mt-1 flex gap-1"><VibeBadge vibe={drop.vibe} /></span>
      </span>
      <Icon name="chevron" className="text-muted" />
    </Link>
  );
}
