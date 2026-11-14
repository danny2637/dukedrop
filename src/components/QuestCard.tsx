import { Link } from 'react-router-dom';
import type { Quest } from '../types';
import { personById } from '../data/mock';
import { formatStart } from '../lib/time';
import { useStore } from '../store/AppStore';
import { useToast } from './Toast';
import { QuestArt } from './QuestArt';
import { LevelBadge } from './LevelBadge';
import { CountdownPill } from './CountdownPill';
import { Icon } from './Icon';
import { VerifiedBadge, OfficialBadge, KindLabel } from './Badges';

export function QuestCard({ quest }: { quest: Quest }) {
  const { isJoined, spotsLeft, join } = useStore();
  const toast = useToast();
  const host = personById(quest.hostId);
  const joined = isJoined(quest.id);
  const left = spotsLeft(quest);
  const full = left === 0 && !joined;

  return (
    <article className="card overflow-hidden">
      <Link to={`/quest/${quest.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Open ${quest.title}`}>
        <div className="relative h-36">
          <QuestArt emoji={quest.emoji} art={quest.art} image={quest.image} alt={`Cover for ${quest.title}`} />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {quest.official && <OfficialBadge />}
            <KindLabel kind={quest.kind} />
          </div>
          <div className="absolute bottom-3 left-3">
            <CountdownPill start={quest.start} durationMin={quest.durationMin} />
          </div>
          <div className="absolute bottom-3 right-3">
            <LevelBadge level={quest.level} />
          </div>
        </div>
        <div className="px-4 pt-3">
          <h3 className="text-lg font-extrabold leading-snug">{quest.title}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
            by <span className="font-bold text-ink">{host?.name}</span>
            {host?.verified && <VerifiedBadge />}
          </p>
          <div className="mt-2 grid gap-1 text-sm text-muted">
            <span className="flex items-center gap-1.5"><Icon name="pin" size={16} />{quest.location}</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" size={16} />{formatStart(quest.start)}</span>
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
        <span className={`text-sm font-extrabold ${full ? 'text-danger' : left <= 2 ? 'text-gold' : 'text-ink'}`}>
          <Icon name="users" size={16} className="-mt-0.5 mr-1 inline" />
          {full ? 'Full' : `${left} ${left === 1 ? 'spot' : 'spots'} left`}
        </span>
        {joined ? (
          <Link to={`/quest/${quest.id}`} className="btn border border-good/40 bg-good/10 !min-h-[44px] text-good">
            <Icon name="check" size={18} /> Joined
          </Link>
        ) : (
          <button
            className="btn-primary"
            disabled={full}
            aria-label={full ? `${quest.title} is full` : `Join ${quest.title}`}
            onClick={() => {
              join(quest.id);
              toast(`You joined ${quest.title}!`, '🎉');
            }}
          >
            {full ? 'Full' : 'Join'}
          </button>
        )}
      </div>
    </article>
  );
}

export function QuestCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden>
      <div className="skeleton h-36 !rounded-none" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-4 w-1/2" />
        <div className="flex justify-between pt-2">
          <div className="skeleton h-5 w-24" />
          <div className="skeleton h-11 w-20 !rounded-full" />
        </div>
      </div>
    </div>
  );
}
